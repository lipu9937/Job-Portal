import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../../services/api.js';
import { useAuth } from '../../context/AuthContext.jsx';
import StatusBadge from '../../components/StatusBadge.jsx';
import AdSlot from '../../components/AdSlot.jsx';
import { fmtDate, NOT_SPECIFIED, safeUrl } from '../../utils/format.js';

function Row({ label, value }) {
  const empty = value === undefined || value === null || value === '';
  return (
    <div className="grid gap-1 border-b border-slate-100 py-3 sm:grid-cols-[180px_1fr]">
      <dt className="text-sm font-medium text-slate-500">{label}</dt>
      <dd className={`whitespace-pre-line text-sm ${empty ? 'italic text-slate-400' : 'text-slate-900'}`}>{empty ? NOT_SPECIFIED : value}</dd>
    </div>
  );
}

// The notification PDF may be a local upload (/uploads/...) or an external https link.
const pdfHref = (u) => (u && (u.startsWith('/uploads/') || safeUrl(u)) ? u : null);

export default function JobDetail() {
  const { slug } = useParams();
  const { user } = useAuth();
  const [job, setJob] = useState(null);
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');
  const [reporting, setReporting] = useState(false);
  const [report, setReport] = useState({ message: '', contactEmail: '' });

  useEffect(() => {
    setJob(null);
    api.get(`/jobs/${slug}`).then((d) => setJob(d.job)).catch((e) => setError(e.message));
  }, [slug]);

  if (error) return <p className="card p-6 text-center text-red-600">{error} · <Link className="underline" to="/jobs">Back to jobs</Link></p>;
  if (!job) return <p className="p-8 text-center text-slate-500">Loading…</p>;

  const apply = safeUrl(job.applyUrl);
  const source = safeUrl(job.officialSourceUrl);
  const pdf = pdfHref(job.notificationPdfUrl);
  const isLive = ['open', 'closing_soon', 'upcoming'].includes(job.applicationStatus);

  const save = async () => {
    try { await api.post(`/saved/${slug}`); setMsg('Saved to your list.'); } catch (e) { setMsg(e.message); }
  };
  const share = async () => {
    const url = window.location.href;
    if (navigator.share) { try { await navigator.share({ title: job.title, url }); } catch { /* cancelled */ } return; }
    await navigator.clipboard?.writeText(url);
    setMsg('Link copied.');
  };
  const submitReport = async (e) => {
    e.preventDefault();
    try { const d = await api.post(`/jobs/${slug}/report`, report); setMsg(d.message); setReporting(false); setReport({ message: '', contactEmail: '' }); } catch (err) { setMsg(err.message); }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_280px]">
      <article className="card p-5 md:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">{job.title}</h1>
            <p className="mt-1 text-slate-600">{job.organization || NOT_SPECIFIED}</p>
          </div>
          <StatusBadge status={job.applicationStatus} />
        </div>

        {!isLive && (
          <p className="mt-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
            {job.applicationStatus === 'check_notification'
              ? 'The closing date is not confirmed here. Check the official notification before applying.'
              : 'Applications for this job are not open. This listing is kept for reference.'}
          </p>
        )}

        <div className="mt-5 flex flex-wrap gap-2">
          {apply ? (
            <a className="btn-primary" href={apply} target="_blank" rel="noopener noreferrer">Apply on official website ↗</a>
          ) : (
            <span className="btn-secondary cursor-not-allowed opacity-70">Apply link not verified</span>
          )}
          {pdf && <a className="btn-secondary" href={pdf} target="_blank" rel="noopener noreferrer">Official notification (PDF) ↗</a>}
          {source && <a className="btn-secondary" href={source} target="_blank" rel="noopener noreferrer">Source website ↗</a>}
        </div>

        <dl className="mt-6">
          <Row label="Type" value={`${job.jobType === 'government' ? 'Government' : 'Private'}${job.recruitmentLevel ? ` · ${job.recruitmentLevel}` : ''}`} />
          <Row label="State / UT" value={job.state} />
          <Row label="Work location" value={[job.location, job.district].filter(Boolean).join(', ')} />
          <Row label="Category" value={job.category} />
          <Row label="Employment type" value={job.employmentType} />
          <Row label="Vacancies" value={job.vacancyCount} />
          <Row label="Qualification" value={job.qualification} />
          <Row label="Age limit" value={job.ageLimit} />
          <Row label="Experience" value={job.experience} />
          <Row label="Eligibility" value={job.eligibility} />
          <Row label="Salary / pay scale" value={job.salary} />
          <Row label="Application starts" value={fmtDate(job.startDate)} />
          <Row label="Last date" value={fmtDate(job.lastDate)} />
          <Row label="Application fee" value={job.applicationFee} />
          <Row label="Selection process" value={job.selectionProcess} />
          <Row label="Instructions" value={job.importantInstructions} />
          <Row label="Notification ref." value={job.notificationReference} />
        </dl>

        <div className="mt-6 rounded-lg bg-slate-50 p-4 text-xs text-slate-600">
          <p><strong>Source:</strong> {job.sourceName || NOT_SPECIFIED}</p>
          <p><strong>Last verified:</strong> {fmtDate(job.lastVerifiedAt) || 'Not verified yet'}</p>
          <p className="mt-2">Details can change. Confirm everything on the official notification before applying.</p>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <button className="btn-secondary" onClick={share}>Share</button>
          {user && <button className="btn-secondary" onClick={save}>Save job</button>}
          <button className="btn-secondary" onClick={() => setReporting(!reporting)}>Report incorrect information</button>
          {msg && <span className="text-sm text-slate-600">{msg}</span>}
        </div>

        {reporting && (
          <form onSubmit={submitReport} className="mt-4 space-y-3 rounded-lg border border-slate-200 p-4">
            <textarea className="input" rows={3} required minLength={5} placeholder="What is wrong or out of date?" value={report.message} onChange={(e) => setReport({ ...report, message: e.target.value })} />
            <input className="input" type="email" placeholder="Your email (optional)" value={report.contactEmail} onChange={(e) => setReport({ ...report, contactEmail: e.target.value })} />
            <button className="btn-primary" type="submit">Send report</button>
          </form>
        )}
      </article>
      <aside className="space-y-4"><AdSlot placement="job_detail" limit={2} /></aside>
    </div>
  );
}
