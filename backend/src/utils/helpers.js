import slugify from 'slugify';
import crypto from 'crypto';

export const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

export class HttpError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

export function makeSlug(title) {
  const base = slugify(title || 'job', { lower: true, strict: true }).slice(0, 80) || 'job';
  return `${base}-${crypto.randomBytes(3).toString('hex')}`;
}

export function escapeRegex(str) {
  return String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const DAY = 24 * 60 * 60 * 1000;

/**
 * Work out what the public should see for a job's application window.
 * A job is only "open" when it is published AND today falls inside its dates.
 * Without a last date we cannot verify the window, so we say so.
 */
export function applicationStatus(job, now = new Date()) {
  if (job.status !== 'published') return job.status;
  const start = job.startDate ? new Date(job.startDate) : null;
  const last = job.lastDate ? new Date(job.lastDate) : null;
  if (!last) return 'check_notification';
  const lastEnd = new Date(last.getTime());
  lastEnd.setUTCHours(23, 59, 59, 999);
  if (now > lastEnd) return 'closed';
  if (start && now < start) return 'upcoming';
  if (lastEnd.getTime() - now.getTime() <= 7 * DAY) return 'closing_soon';
  return 'open';
}

export function endOfDay(date) {
  const d = new Date(date);
  d.setUTCHours(23, 59, 59, 999);
  return d;
}
