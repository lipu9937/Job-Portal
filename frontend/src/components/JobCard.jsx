import { Link } from 'react-router-dom';
import StatusBadge from './StatusBadge.jsx';
import { fmtDate } from '../utils/format.js';

export default function JobCard({ job }) {
  return (
    <Link to={`/jobs/${job.slug}`} className="card block p-4 transition hover:border-brand-500 hover:shadow-md">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h3 className="font-semibold text-slate-900">{job.title}</h3>
        <StatusBadge status={job.applicationStatus} />
      </div>
      <p className="mt-1 text-sm text-slate-600">{job.organization || 'Organization not specified'}</p>
      <div className="mt-3 flex flex-wrap gap-2 text-xs text-slate-600">
        <span className="rounded bg-slate-100 px-2 py-1 capitalize">{job.jobType}</span>
        {job.state && <span className="rounded bg-slate-100 px-2 py-1">{job.state}</span>}
        {job.category && <span className="rounded bg-slate-100 px-2 py-1">{job.category}</span>}
        {job.qualificationLevel && <span className="rounded bg-slate-100 px-2 py-1">{job.qualificationLevel}</span>}
        {job.vacancyCount != null && <span className="rounded bg-slate-100 px-2 py-1">{job.vacancyCount} posts</span>}
        {job.urgent && <span className="rounded bg-red-100 px-2 py-1 text-red-700">Urgent</span>}
      </div>
      <p className="mt-3 text-xs text-slate-500">
        Last date: <span className="font-medium text-slate-700">{fmtDate(job.lastDate) || 'See notification'}</span>
      </p>
    </Link>
  );
}
