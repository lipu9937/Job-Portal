import { Job } from '../models/Job.js';
import { Report } from '../models/Report.js';
import { SavedJob } from '../models/SavedJob.js';
import { HttpError, asyncHandler, applicationStatus, escapeRegex, endOfDay } from '../utils/helpers.js';
import { REGIONS, CATEGORIES, QUALIFICATIONS, EMPLOYMENT_TYPES } from '../utils/constants.js';
import { reportSchema } from '../validators/schemas.js';

const PUBLIC_STATUSES = ['published', 'closed', 'expired'];
const DAY = 24 * 60 * 60 * 1000;

// Never expose admin-only bookkeeping on public routes.
const PUBLIC_SELECT = '-pdf.storedName -createdBy -__v';

export function present(job) {
  const obj = job.toObject ? job.toObject() : job;
  return { ...obj, applicationStatus: applicationStatus(obj) };
}

function buildFilter(q) {
  const filter = {};
  const status = PUBLIC_STATUSES.includes(q.status) ? q.status : 'published';
  filter.status = status;
  if (status === 'published') filter.$or = [{ lastDate: { $gte: new Date(new Date().setUTCHours(0, 0, 0, 0)) } }, { lastDate: null }, { lastDate: { $exists: false } }];

  if (q.jobType === 'government' || q.jobType === 'private') filter.jobType = q.jobType;
  if (q.recruitmentLevel) filter.recruitmentLevel = q.recruitmentLevel;
  if (q.state) filter.state = q.state;
  if (q.district) filter.district = new RegExp(`^${escapeRegex(q.district)}$`, 'i');
  if (q.category) filter.category = q.category;
  if (q.qualification) filter.qualificationLevel = q.qualification;
  if (q.employmentType) filter.employmentType = q.employmentType;
  if (q.featured === 'true') filter.featured = true;

  if (q.q) {
    const rx = new RegExp(escapeRegex(String(q.q).slice(0, 100)), 'i');
    filter.$and = [{ $or: [{ title: rx }, { organization: rx }, { category: rx }, { state: rx }] }];
  }
  return filter;
}

export const listJobs = asyncHandler(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 20));
  const filter = buildFilter(req.query);

  const sortMap = {
    newest: { publishedAt: -1, createdAt: -1 },
    lastDate: { lastDate: 1 },
    oldest: { publishedAt: 1 },
  };
  const sort = sortMap[req.query.sort] || sortMap.newest;

  const [items, total] = await Promise.all([
    Job.find(filter).select(PUBLIC_SELECT).sort(sort).skip((page - 1) * limit).limit(limit),
    Job.countDocuments(filter),
  ]);
  res.json({ items: items.map(present), total, page, pages: Math.ceil(total / limit) || 1 });
});

export const getJob = asyncHandler(async (req, res) => {
  const job = await Job.findOne({ slug: req.params.slug, status: { $in: PUBLIC_STATUSES } }).select(PUBLIC_SELECT);
  if (!job) throw new HttpError(404, 'Job not found');
  res.json({ job: present(job) });
});

export const getStates = asyncHandler(async (_req, res) => {
  const counts = await Job.aggregate([
    { $match: { status: 'published' } },
    { $group: { _id: '$state', count: { $sum: 1 } } },
  ]);
  const map = Object.fromEntries(counts.map((c) => [c._id, c.count]));
  res.json({ states: REGIONS.map((name) => ({ name, count: map[name] || 0 })) });
});

export const getCategories = (_req, res) =>
  res.json({ categories: CATEGORIES, qualifications: QUALIFICATIONS, employmentTypes: EMPLOYMENT_TYPES });

export const latestJobs = asyncHandler(async (req, res) => {
  const limit = Math.min(30, parseInt(req.query.limit, 10) || 10);
  const filter = buildFilter({ status: 'published' });
  const items = await Job.find(filter).select(PUBLIC_SELECT).sort({ publishedAt: -1 }).limit(limit);
  res.json({ items: items.map(present) });
});

export const closingSoon = asyncHandler(async (req, res) => {
  const limit = Math.min(30, parseInt(req.query.limit, 10) || 10);
  const now = new Date();
  const items = await Job.find({
    status: 'published',
    lastDate: { $gte: new Date(now.setUTCHours(0, 0, 0, 0)), $lte: endOfDay(new Date(Date.now() + 7 * DAY)) },
  })
    .select(PUBLIC_SELECT)
    .sort({ lastDate: 1 })
    .limit(limit);
  res.json({ items: items.map(present) });
});

export const featuredJobs = asyncHandler(async (_req, res) => {
  const items = await Job.find(buildFilter({ status: 'published', featured: 'true' }))
    .select(PUBLIC_SELECT)
    .sort({ publishedAt: -1 })
    .limit(6);
  res.json({ items: items.map(present) });
});

export const reportJob = asyncHandler(async (req, res) => {
  const data = reportSchema.parse(req.body);
  const job = await Job.findOne({ slug: req.params.slug, status: { $in: PUBLIC_STATUSES } });
  if (!job) throw new HttpError(404, 'Job not found');
  await Report.create({ jobId: job._id, message: data.message, contactEmail: data.contactEmail || undefined });
  res.status(201).json({ message: 'Thank you. Our team will review this report.' });
});

// ---- Saved jobs (candidate accounts) ----
export const listSaved = asyncHandler(async (req, res) => {
  const saved = await SavedJob.find({ userId: req.user._id }).sort({ createdAt: -1 }).populate({ path: 'jobId', select: PUBLIC_SELECT });
  res.json({ items: saved.filter((s) => s.jobId).map((s) => present(s.jobId)) });
});

export const saveJob = asyncHandler(async (req, res) => {
  const job = await Job.findOne({ slug: req.params.slug, status: { $in: PUBLIC_STATUSES } });
  if (!job) throw new HttpError(404, 'Job not found');
  await SavedJob.updateOne({ userId: req.user._id, jobId: job._id }, { $setOnInsert: { userId: req.user._id, jobId: job._id } }, { upsert: true });
  res.status(201).json({ message: 'Saved' });
});

export const unsaveJob = asyncHandler(async (req, res) => {
  const job = await Job.findOne({ slug: req.params.slug });
  if (job) await SavedJob.deleteOne({ userId: req.user._id, jobId: job._id });
  res.json({ message: 'Removed' });
});
