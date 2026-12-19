export const NOT_SPECIFIED = 'Not specified in notification';

export function fmtDate(value) {
  if (!value) return null;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' });
}

export function fmtDateTime(value) {
  if (!value) return '';
  return new Date(value).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
}

export const toInputDate = (v) => (v ? new Date(v).toISOString().slice(0, 10) : '');

export const STATUS_LABELS = {
  open: ['Open', 'bg-green-100 text-green-800'],
  closing_soon: ['Closing soon', 'bg-amber-100 text-amber-800'],
  upcoming: ['Upcoming', 'bg-blue-100 text-blue-800'],
  closed: ['Closed', 'bg-slate-200 text-slate-700'],
  expired: ['Expired', 'bg-red-100 text-red-700'],
  check_notification: ['Check notification', 'bg-slate-100 text-slate-700'],
  draft: ['Draft', 'bg-slate-100 text-slate-700'],
  pending_review: ['Pending review', 'bg-purple-100 text-purple-800'],
  published: ['Published', 'bg-green-100 text-green-800'],
  archived: ['Archived', 'bg-slate-200 text-slate-600'],
};

export const AD_PLACEMENT_LABELS = {
  homepage_banner: 'Homepage banner',
  sidebar: 'Sidebar',
  job_list: 'Job list page',
  job_detail: 'Job detail page',
  footer: 'Footer',
};

/** Only allow http(s) links so a bad value can never become a javascript: URL. */
export function safeUrl(url) {
  return typeof url === 'string' && /^https?:\/\//i.test(url) ? url : null;
}
