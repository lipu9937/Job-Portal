import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { requireAuth, requireStaff, requireAdmin } from '../middleware/auth.js';
import { uploadPdf, uploadAdImage } from '../middleware/upload.js';
import * as auth from '../controllers/authController.js';
import * as jobs from '../controllers/jobController.js';
import * as adminJobs from '../controllers/adminJobController.js';
import * as ads from '../controllers/adController.js';
import * as admin from '../controllers/adminController.js';

const router = Router();

const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 30, standardHeaders: true, legacyHeaders: false, message: { message: 'Too many attempts. Try again later.' } });
const uploadLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 60, standardHeaders: true, legacyHeaders: false, message: { message: 'Too many uploads. Try again later.' } });
const formLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 20, standardHeaders: true, legacyHeaders: false, message: { message: 'Too many requests. Try again later.' } });
const trackLimiter = rateLimit({ windowMs: 60 * 1000, limit: 60, standardHeaders: true, legacyHeaders: false });

router.get('/health', (_req, res) => res.json({ status: 'ok' }));

// ---- Authentication ----
router.post('/auth/register', authLimiter, auth.register);
router.post('/auth/login', authLimiter, auth.login);
router.post('/auth/logout', auth.logout);
router.get('/auth/me', requireAuth, auth.me);
router.patch('/auth/preferences', requireAuth, auth.updatePreferences);

// ---- Public jobs (fixed paths must come before :slug) ----
router.get('/jobs', jobs.listJobs);
router.get('/jobs/states', jobs.getStates);
router.get('/jobs/categories', jobs.getCategories);
router.get('/jobs/latest', jobs.latestJobs);
router.get('/jobs/closing-soon', jobs.closingSoon);
router.get('/jobs/featured', jobs.featuredJobs);
router.get('/jobs/:slug', jobs.getJob);
router.post('/jobs/:slug/report', formLimiter, jobs.reportJob);

// ---- Saved jobs ----
router.get('/saved', requireAuth, jobs.listSaved);
router.post('/saved/:slug', requireAuth, jobs.saveJob);
router.delete('/saved/:slug', requireAuth, jobs.unsaveJob);

// ---- Public ads + site pages ----
router.get('/ads/active', ads.activeAds);
router.post('/ads/:id/impression', trackLimiter, ads.trackAd('impressions'));
router.post('/ads/:id/click', trackLimiter, ads.trackAd('clicks'));
router.get('/pages/:slug', admin.getPage);

// ---- Admin: jobs ----
router.get('/admin/jobs', requireStaff, adminJobs.adminListJobs);
router.post('/admin/jobs', requireStaff, adminJobs.adminCreateJob);
router.post('/admin/jobs/upload-pdf', requireStaff, uploadLimiter, uploadPdf, adminJobs.uploadRecruitmentPdf);
router.get('/admin/jobs/:id', requireStaff, adminJobs.adminGetJob);
router.patch('/admin/jobs/:id', requireStaff, adminJobs.adminUpdateJob);
router.delete('/admin/jobs/:id', requireAdmin, adminJobs.adminDeleteJob);
router.patch('/admin/jobs/:id/publish', requireStaff, adminJobs.adminPublishJob);
router.patch('/admin/jobs/:id/unpublish', requireStaff, adminJobs.adminSetStatus('draft', 'job.unpublish'));
router.patch('/admin/jobs/:id/close', requireStaff, adminJobs.adminSetStatus('closed', 'job.close'));
router.patch('/admin/jobs/:id/archive', requireStaff, adminJobs.adminSetStatus('archived', 'job.archive'));
router.patch('/admin/jobs/:id/verify', requireStaff, adminJobs.adminVerifyJob);
router.post('/admin/jobs/:id/reprocess-pdf', requireStaff, adminJobs.reprocessPdf);

// ---- Admin: ads ----
router.get('/admin/ads', requireStaff, ads.adminListAds);
router.post('/admin/ads', requireStaff, ads.adminCreateAd);
router.post('/admin/ads/upload-image', requireStaff, uploadLimiter, uploadAdImage, ads.uploadAdImageHandler);
router.get('/admin/ads/:id', requireStaff, ads.adminGetAd);
router.patch('/admin/ads/:id', requireStaff, ads.adminUpdateAd);
router.delete('/admin/ads/:id', requireAdmin, ads.adminDeleteAd);

// ---- Admin: dashboard, users, logs, reports, pages ----
router.get('/admin/dashboard', requireStaff, admin.dashboard);
router.get('/admin/users', requireAdmin, admin.listUsers);
router.patch('/admin/users/:id/status', requireAdmin, admin.updateUserStatus);
router.get('/admin/audit-logs', requireAdmin, admin.listAuditLogs);
router.get('/admin/reports', requireStaff, admin.listReports);
router.patch('/admin/reports/:id', requireStaff, admin.updateReport);
router.get('/admin/pages', requireStaff, admin.listPages);
router.put('/admin/pages/:slug', requireAdmin, admin.savePage);

export default router;
