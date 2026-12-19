import { Job } from '../models/Job.js';
import { User } from '../models/User.js';
import { Advertisement } from '../models/Advertisement.js';
import { AuditLog } from '../models/AuditLog.js';
import { Report } from '../models/Report.js';
import { Page } from '../models/Page.js';
import { HttpError, asyncHandler, applicationStatus, endOfDay } from '../utils/helpers.js';
import { pageSchema } from '../validators/schemas.js';
import { audit } from '../utils/audit.js';

const DAY = 24 * 60 * 60 * 1000;

export const dashboard = asyncHandler(async (_req, res) => {
  const now = new Date();
  const [statusAgg, typeAgg, stateAgg, catAgg, closing, adAgg, recent, openReports] = await Promise.all([
    Job.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Job.aggregate([{ $match: { status: 'published' } }, { $group: { _id: '$jobType', count: { $sum: 1 } } }]),
    Job.aggregate([{ $match: { status: 'published' } }, { $group: { _id: '$state', count: { $sum: 1 } } }, { $sort: { count: -1 } }, { $limit: 10 }]),
    Job.aggregate([{ $match: { status: 'published' } }, { $group: { _id: '$category', count: { $sum: 1 } } }, { $sort: { count: -1 } }]),
    Job.find({ status: 'published', lastDate: { $gte: new Date(new Date().setUTCHours(0, 0, 0, 0)), $lte: endOfDay(new Date(now.getTime() + 7 * DAY)) } })
      .sort({ lastDate: 1 }).limit(8).select('title organization lastDate slug'),
    Advertisement.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 }, impressions: { $sum: '$impressions' }, clicks: { $sum: '$clicks' } } },
    ]),
    AuditLog.find().sort({ createdAt: -1 }).limit(8),
    Report.countDocuments({ status: 'open' }),
  ]);

  const byStatus = Object.fromEntries(statusAgg.map((s) => [s._id, s.count]));
  const total = Object.values(byStatus).reduce((a, b) => a + b, 0);
  res.json({
    totals: {
      total,
      published: byStatus.published || 0,
      draft: byStatus.draft || 0,
      pendingReview: byStatus.pending_review || 0,
      expired: byStatus.expired || 0,
      closed: byStatus.closed || 0,
      archived: byStatus.archived || 0,
      openReports,
    },
    byType: Object.fromEntries(typeAgg.map((t) => [t._id, t.count])),
    byState: stateAgg.map((s) => ({ name: s._id || 'Unspecified', count: s.count })),
    byCategory: catAgg.map((c) => ({ name: c._id || 'Other', count: c.count })),
    closingSoon: closing.map((j) => ({ ...j.toObject(), applicationStatus: applicationStatus({ status: 'published', lastDate: j.lastDate }) })),
    ads: adAgg.map((a) => ({ status: a._id, count: a.count, impressions: a.impressions, clicks: a.clicks })),
    recentActivity: recent,
  });
});

export const listUsers = asyncHandler(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = 25;
  const filter = req.query.role ? { role: req.query.role } : {};
  const [items, total] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    User.countDocuments(filter),
  ]);
  res.json({ items, total, page, pages: Math.ceil(total / limit) || 1 });
});

export const updateUserStatus = asyncHandler(async (req, res) => {
  const { isActive, role } = req.body || {};
  const user = await User.findById(req.params.id);
  if (!user) throw new HttpError(404, 'User not found');
  if (String(user._id) === String(req.user._id)) throw new HttpError(400, 'You cannot change your own access');
  const changes = {};
  if (typeof isActive === 'boolean') { user.isActive = isActive; changes.isActive = isActive; }
  if (['user', 'editor', 'admin'].includes(role)) { user.role = role; changes.role = role; }
  await user.save();
  await audit(req, 'user.update', 'User', user._id, changes);
  res.json({ user });
});

export const listAuditLogs = asyncHandler(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = 30;
  const [items, total] = await Promise.all([
    AuditLog.find().sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    AuditLog.countDocuments(),
  ]);
  res.json({ items, total, page, pages: Math.ceil(total / limit) || 1 });
});

export const listReports = asyncHandler(async (req, res) => {
  const filter = req.query.status ? { status: req.query.status } : {};
  const items = await Report.find(filter).sort({ createdAt: -1 }).limit(100).populate('jobId', 'title slug');
  res.json({ items });
});

export const updateReport = asyncHandler(async (req, res) => {
  const status = req.body?.status;
  if (!['open', 'resolved', 'dismissed'].includes(status)) throw new HttpError(400, 'Invalid status');
  const report = await Report.findByIdAndUpdate(req.params.id, { status }, { new: true });
  if (!report) throw new HttpError(404, 'Report not found');
  await audit(req, 'report.update', 'Report', report._id, { status });
  res.json({ report });
});

// ---- Site pages (About, Contact, FAQ, Terms, Privacy, Disclaimer) ----
export const getPage = asyncHandler(async (req, res) => {
  const page = await Page.findOne({ slug: req.params.slug.toLowerCase() });
  if (!page) throw new HttpError(404, 'Page not found');
  res.json({ page });
});

export const listPages = asyncHandler(async (_req, res) => {
  res.json({ items: await Page.find().sort({ slug: 1 }) });
});

export const savePage = asyncHandler(async (req, res) => {
  const data = pageSchema.parse(req.body);
  const slug = req.params.slug.toLowerCase();
  if (!/^[a-z0-9-]{2,40}$/.test(slug)) throw new HttpError(400, 'Invalid slug');
  const page = await Page.findOneAndUpdate({ slug }, { ...data, slug, updatedBy: req.user._id }, { upsert: true, new: true });
  await audit(req, 'page.save', 'Page', page._id, { slug });
  res.json({ page });
});
