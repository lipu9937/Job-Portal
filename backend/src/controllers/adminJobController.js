import path from 'path';
import { Job } from '../models/Job.js';
import { HttpError, asyncHandler, makeSlug, escapeRegex, endOfDay } from '../utils/helpers.js';
import { jobSchema, jobUpdateSchema } from '../validators/schemas.js';
import { audit } from '../utils/audit.js';
import { env } from '../config/env.js';
import { hasPdfSignature, removeFile } from '../middleware/upload.js';
import { extractFromPdf } from '../services/pdf/extract.js';
import { applicationStatus } from '../utils/helpers.js';

const withStatus = (job) => ({ ...job.toObject(), applicationStatus: applicationStatus(job.toObject()) });

export const adminListJobs = asyncHandler(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 20));
  const filter = {};
  if (req.query.status) filter.status = req.query.status;
  if (req.query.jobType) filter.jobType = req.query.jobType;
  if (req.query.state) filter.state = req.query.state;
  if (req.query.q) {
    const rx = new RegExp(escapeRegex(String(req.query.q).slice(0, 100)), 'i');
    filter.$or = [{ title: rx }, { organization: rx }];
  }
  const [items, total] = await Promise.all([
    Job.find(filter).sort({ updatedAt: -1 }).skip((page - 1) * limit).limit(limit),
    Job.countDocuments(filter),
  ]);
  res.json({ items: items.map(withStatus), total, page, pages: Math.ceil(total / limit) || 1 });
});

export const adminGetJob = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id);
  if (!job) throw new HttpError(404, 'Job not found');
  res.json({ job: withStatus(job) });
});

export const adminCreateJob = asyncHandler(async (req, res) => {
  const data = jobSchema.parse(req.body);
  // Publishing goes through the dedicated publish endpoint so it can run its checks.
  if (data.status === 'published') data.status = 'pending_review';
  const job = await Job.create({ ...data, slug: makeSlug(data.title), createdBy: req.user._id });
  await audit(req, 'job.create', 'Job', job._id, { title: job.title });
  res.status(201).json({ job: withStatus(job) });
});

export const adminUpdateJob = asyncHandler(async (req, res) => {
  const data = jobUpdateSchema.parse(req.body);
  const job = await Job.findById(req.params.id);
  if (!job) throw new HttpError(404, 'Job not found');
  if (data.status === 'published' && job.status !== 'published') {
    throw new HttpError(400, 'Use the Publish action to publish a job');
  }
  const changes = {};
  for (const [k, v] of Object.entries(data)) {
    if (String(job[k]) !== String(v)) changes[k] = { from: job[k], to: v };
  }
  Object.assign(job, data);
  await job.save();
  await audit(req, 'job.update', 'Job', job._id, changes);
  res.json({ job: withStatus(job) });
});

export const adminDeleteJob = asyncHandler(async (req, res) => {
  const job = await Job.findByIdAndDelete(req.params.id);
  if (!job) throw new HttpError(404, 'Job not found');
  if (job.pdf?.storedName) removeFile(path.join(env.uploadsDir, 'pdfs', job.pdf.storedName));
  await audit(req, 'job.delete', 'Job', job._id, { title: job.title });
  res.json({ message: 'Deleted' });
});

export const adminPublishJob = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id);
  if (!job) throw new HttpError(404, 'Job not found');

  const problems = [];
  if (!job.title) problems.push('title');
  if (!job.organization) problems.push('organization');
  if (!job.state) problems.push('state / region');
  if (!job.officialSourceUrl && !job.notificationPdfUrl) problems.push('official source URL or notification PDF');
  if (problems.length) throw new HttpError(400, `Cannot publish. Missing: ${problems.join(', ')}`);
  if (job.lastDate && endOfDay(job.lastDate) < new Date()) {
    throw new HttpError(400, 'The last date has already passed. Update the date, or close the job instead.');
  }

  job.status = 'published';
  job.publishedAt = job.publishedAt || new Date();
  job.lastVerifiedAt = new Date(); // the admin just verified it against the source
  await job.save();
  await audit(req, 'job.publish', 'Job', job._id, { title: job.title });
  res.json({ job: withStatus(job) });
});

export const adminSetStatus = (status, action) =>
  asyncHandler(async (req, res) => {
    const job = await Job.findById(req.params.id);
    if (!job) throw new HttpError(404, 'Job not found');
    job.status = status;
    await job.save();
    await audit(req, action, 'Job', job._id, { status });
    res.json({ job: withStatus(job) });
  });

export const adminVerifyJob = asyncHandler(async (req, res) => {
  const job = await Job.findByIdAndUpdate(req.params.id, { lastVerifiedAt: new Date() }, { new: true });
  if (!job) throw new HttpError(404, 'Job not found');
  await audit(req, 'job.verify', 'Job', job._id);
  res.json({ job: withStatus(job) });
});

/** Apply the extracted suggestions onto a job document (never publishes). */
function applyExtraction(job, result) {
  const f = result.fields || {};
  const set = (key, value) => {
    if (value !== undefined && value !== null && value !== '') job[key] = value;
  };
  for (const key of [
    'title', 'organization', 'state', 'vacancyCount', 'qualification', 'qualificationLevel', 'ageLimit', 'salary',
    'applicationFee', 'selectionProcess', 'experience', 'notificationReference', 'applyUrl', 'officialSourceUrl', 'category',
  ]) {
    set(key, f[key]);
  }
  if (f.startDate) job.startDate = new Date(f.startDate);
  if (f.lastDate) job.lastDate = new Date(f.lastDate);
  job.status = 'pending_review';
  job.pdf.extractionStatus = result.status;
  job.pdf.extractedTextLength = (result.text || '').length;
  job.pdf.extractedFields = Object.keys(f);
  job.pdf.note =
    result.status === 'needs_ocr'
      ? 'This PDF has little or no text (likely scanned). Fill the details in manually.'
      : result.status === 'failed'
        ? `Could not read the PDF: ${result.error}`
        : 'Fields are automatic suggestions. Check each one against the PDF before publishing.';
}

export const uploadRecruitmentPdf = asyncHandler(async (req, res) => {
  if (!req.file) throw new HttpError(400, 'Attach a PDF in the "pdf" field');
  if (!hasPdfSignature(req.file.path)) {
    removeFile(req.file.path);
    throw new HttpError(400, 'File is not a valid PDF');
  }

  const result = await extractFromPdf(req.file.path);
  const f = result.fields || {};
  const title = f.title || req.body.title || path.parse(req.file.originalname).name || 'Untitled recruitment';

  const job = new Job({
    title: String(title).slice(0, 300),
    slug: makeSlug(title),
    status: 'pending_review',
    sourceName: String(req.body.sourceName || '').slice(0, 200),
    officialSourceUrl: /^https?:\/\//i.test(req.body.officialSourceUrl || '') ? req.body.officialSourceUrl : '',
    applyUrl: '',
    jobType: req.body.jobType === 'private' ? 'private' : 'government',
    createdBy: req.user._id,
    notificationPdfUrl: '', // set below to the stored file
    pdf: {
      originalName: req.file.originalname.slice(0, 200),
      storedName: req.file.filename,
      sizeBytes: req.file.size,
      uploadedAt: new Date(),
    },
  });
  job.notificationPdfUrl = `/uploads/pdfs/${req.file.filename}`;
  applyExtraction(job, result);
  // Keep what the admin typed in the form if they provided it.
  if (/^https?:\/\//i.test(req.body.officialSourceUrl || '')) job.officialSourceUrl = req.body.officialSourceUrl;
  await job.save();

  await audit(req, 'job.upload_pdf', 'Job', job._id, { file: req.file.originalname, extraction: result.status });
  res.status(201).json({ job: withStatus(job), extraction: { status: result.status, fields: Object.keys(f) } });
});

export const reprocessPdf = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id);
  if (!job) throw new HttpError(404, 'Job not found');
  if (!job.pdf?.storedName) throw new HttpError(400, 'This job has no uploaded PDF');
  const result = await extractFromPdf(path.join(env.uploadsDir, 'pdfs', job.pdf.storedName));
  // Re-run suggestions, but only fill blanks so admin edits are not overwritten.
  const blank = {};
  for (const [k, v] of Object.entries(result.fields || {})) {
    const current = job[k];
    if (current === undefined || current === null || current === '') blank[k] = v;
  }
  applyExtraction(job, { ...result, fields: blank });
  if (job.status !== 'published') job.status = 'pending_review';
  await job.save();
  await audit(req, 'job.reprocess_pdf', 'Job', job._id, { extraction: result.status });
  res.json({ job: withStatus(job) });
});
