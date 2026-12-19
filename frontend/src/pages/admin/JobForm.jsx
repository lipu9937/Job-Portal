import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../../services/api.js';
import { useAuth } from '../../context/AuthContext.jsx';
import StatusBadge from '../../components/StatusBadge.jsx';
import JobCard from '../../components/JobCard.jsx';
import { fmtDateTime, toInputDate } from '../../utils/format.js';

const EMPTY = {
  title: '', organization: '', jobType: 'government', recruitmentLevel: 'state', state: '', district: '', category: 'Other',
  employmentType: 'Full-time', location: '', vacancyCount: '', qualification: '', qualificationLevel: '', ageLimit: '', salary: '',
  experience: '', eligibility: '', applicationFee: '', selectionProcess: '', importantInstructions: '', notificationReference: '',
  startDate: '', lastDate: '', featured: false, urgent: false, notificationPdfUrl: '', officialSourceUrl: '', applyUrl: '', sourceName: '',
};

function Field({ label, suggested, children, wide }) {
  return (
    <div className={wide ? 'md:col-span-2' : ''}>
      <label className="label">{label}{suggested && <span className="ml-2 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] normal-case text-amber-800">auto-suggested, please check</span>}</label>
      {children}
    </div>
  );
}

export default function JobForm() {
  const { id } = useParams();
  const isNew = !id || id === 'new';
  const navigate = useNavigate();
  const { isAdmin } = useAuth();
  const [form, setForm] = useState(EMPTY);
  const [job, setJob] = useState(null);
  const [meta, setMeta] = useState({ categories: [], qualifications: [], employmentTypes: [] });
  const [regions, setRegions] = useState([]);
  const [msg, setMsg] = useState({ type: '', text: '' });
  const [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState(false);

  useEffect(() => {
    api.get('/jobs/categories').then(setMeta).catch(() => {});
    api.get('/jobs/states').then((d) => setRegions(d.states.map((s) => s.name))).catch(() => {});
  }, []);

  const hydrate = (j) => {
    setJob(j);
    const next = { ...EMPTY };
    Object.keys(EMPTY).forEach((k) => { if (j[k] !== undefined && j[k] !== null) next[k] = j[k]; });
    next.startDate = toInputDate(j.startDate);
    next.lastDate = toInputDate(j.lastDate);
    setForm(next);
  };

  useEffect(() => {
    if (isNew) return;
    api.get(`/admin/jobs/${id}`).then((d) => hydrate(d.job)).catch((e) => setMsg({ type: 'error', text: e.message }));
  }, [id, isNew]);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });
  const suggested = (k) => job?.pdf?.extractedFields?.includes(k);

  const payload = () => {
    const p = { ...form };
    if (p.vacancyCount === '' || p.vacancyCount == null) delete p.vacancyCount;
    else p.vacancyCount = Number(p.vacancyCount);
    return p;
  };

  const run = async (fn, okText) => {
    setBusy(true);
    setMsg({ type: '', text: '' });
    try { await fn(); if (okText) setMsg({ type: 'ok', text: okText }); } catch (e) { setMsg({ type: 'error', text: e.message }); } finally { setBusy(false); }
  };

  const save = (e) => {
    e?.preventDefault();
    return run(async () => {
      if (isNew) {
        const d = await api.post('/admin/jobs', payload());
        navigate(`/admin/jobs/${d.job._id}`, { replace: true });
      } else {
        const d = await api.patch(`/admin/jobs/${id}`, payload());
        hydrate(d.job);
      }
    }, 'Saved.');
  };

  const action = (name, okText) => run(async () => {
    if (!isNew) await api.patch(`/admin/jobs/${id}`, payload()); // save edits first
    const d = await api.patch(`/admin/jobs/${id}/${name}`);
    hydrate(d.job);
  }, okText);

  const reprocess = () => run(async () => { const d = await api.post(`/admin/jobs/${id}/reprocess-pdf`); hydrate(d.job); }, 'Re-read the PDF. Only empty fields were filled.');
  const remove = async () => {
    if (!confirm('Delete this job permanently?')) return;
    await run(async () => { await api.del(`/admin/jobs/${id}`); navigate('/admin/jobs'); });
  };

  return (
    <form onSubmit={save} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-bold">{isNew ? 'New job post' : 'Edit job post'}</h1>
        {job && <div className="flex items-center gap-2"><StatusBadge status={job.status} />{job.lastVerifiedAt && <span className="text-xs text-slate-500">Verified {fmtDateTime(job.lastVerifiedAt)}</span>}</div>}
      </div>

      {msg.text && <p className={`rounded-lg p-3 text-sm ${msg.type === 'error' ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'}`}>{msg.text}</p>}

      {job?.pdf?.originalName && (
        <div className="card space-y-2 border-amber-300 bg-amber-50 p-4 text-sm">
          <p><strong>Source PDF:</strong> {job.pdf.originalName} {job.notificationPdfUrl && <a className="ml-2 text-brand-700 underline" href={job.notificationPdfUrl} target="_blank" rel="noreferrer">Open PDF ↗</a>}</p>
          <p className="text-amber-900">{job.pdf.note}</p>
          <p className="text-xs text-amber-900">Compare each value with the PDF. Nothing is published until you press Approve &amp; Publish.</p>
          <button type="button" className="btn-secondary" onClick={reprocess} disabled={busy}>Re-read PDF (fills empty fields only)</button>
        </div>
      )}

      <div className="card grid gap-4 p-5 md:grid-cols-2">
        <Field label="Title *" suggested={suggested('title')} wide><input className="input" required minLength={3} value={form.title} onChange={set('title')} /></Field>
        <Field label="Organization *" suggested={suggested('organization')}><input className="input" value={form.organization} onChange={set('organization')} /></Field>
        <Field label="Source name"><input className="input" value={form.sourceName} onChange={set('sourceName')} placeholder="e.g. Official website of the commission" /></Field>
        <Field label="Government / private"><select className="input" value={form.jobType} onChange={set('jobType')}><option value="government">Government</option><option value="private">Private</option></select></Field>
        <Field label="Level"><select className="input" value={form.recruitmentLevel} onChange={set('recruitmentLevel')}><option value="central">Central</option><option value="state">State</option><option value="other">Other</option></select></Field>
        <Field label="State / UT *" suggested={suggested('state')}>
          <select className="input" value={form.state} onChange={set('state')}><option value="">Select…</option>{regions.map((r) => <option key={r}>{r}</option>)}</select>
        </Field>
        <Field label="District"><input className="input" value={form.district} onChange={set('district')} /></Field>
        <Field label="Category" suggested={suggested('category')}><select className="input" value={form.category} onChange={set('category')}>{meta.categories.map((c) => <option key={c}>{c}</option>)}</select></Field>
        <Field label="Employment type"><select className="input" value={form.employmentType} onChange={set('employmentType')}>{meta.employmentTypes.map((c) => <option key={c}>{c}</option>)}</select></Field>
        <Field label="Work location"><input className="input" value={form.location} onChange={set('location')} /></Field>
        <Field label="Vacancies" suggested={suggested('vacancyCount')}><input className="input" type="number" min="0" value={form.vacancyCount} onChange={set('vacancyCount')} /></Field>
        <Field label="Qualification level" suggested={suggested('qualificationLevel')}><select className="input" value={form.qualificationLevel} onChange={set('qualificationLevel')}><option value="">—</option>{meta.qualifications.map((c) => <option key={c}>{c}</option>)}</select></Field>
        <Field label="Qualification details" suggested={suggested('qualification')} wide><textarea className="input" rows={2} value={form.qualification} onChange={set('qualification')} /></Field>
        <Field label="Age limit" suggested={suggested('ageLimit')}><input className="input" value={form.ageLimit} onChange={set('ageLimit')} /></Field>
        <Field label="Experience" suggested={suggested('experience')}><input className="input" value={form.experience} onChange={set('experience')} /></Field>
        <Field label="Salary / pay scale" suggested={suggested('salary')}><input className="input" value={form.salary} onChange={set('salary')} /></Field>
        <Field label="Application fee" suggested={suggested('applicationFee')}><input className="input" value={form.applicationFee} onChange={set('applicationFee')} /></Field>
        <Field label="Application start date" suggested={suggested('startDate')}><input className="input" type="date" value={form.startDate} onChange={set('startDate')} /></Field>
        <Field label="Last date" suggested={suggested('lastDate')}><input className="input" type="date" value={form.lastDate} onChange={set('lastDate')} /></Field>
        <Field label="Selection process" suggested={suggested('selectionProcess')} wide><textarea className="input" rows={2} value={form.selectionProcess} onChange={set('selectionProcess')} /></Field>
        <Field label="Eligibility" wide><textarea className="input" rows={3} value={form.eligibility} onChange={set('eligibility')} /></Field>
        <Field label="Important instructions" wide><textarea className="input" rows={3} value={form.importantInstructions} onChange={set('importantInstructions')} /></Field>
        <Field label="Notification reference" suggested={suggested('notificationReference')}><input className="input" value={form.notificationReference} onChange={set('notificationReference')} /></Field>
        <div className="flex items-end gap-6 pb-2 text-sm">
          <label className="flex items-center gap-2"><input type="checkbox" checked={form.featured} onChange={set('featured')} /> Featured</label>
          <label className="flex items-center gap-2"><input type="checkbox" checked={form.urgent} onChange={set('urgent')} /> Urgent</label>
        </div>
      </div>

      <div className="card grid gap-4 p-5 md:grid-cols-2">
        <h2 className="font-semibold md:col-span-2">Official links</h2>
        <Field label="Official apply link" suggested={suggested('applyUrl')} wide>
          <input className="input" type="url" placeholder="https://… (leave empty if not verified)" value={form.applyUrl} onChange={set('applyUrl')} />
          {!form.applyUrl && <p className="mt-1 text-xs text-slate-500">Empty means the public page shows “Apply link not verified”.</p>}
        </Field>
        <Field label="Official source URL" suggested={suggested('officialSourceUrl')}><input className="input" type="url" value={form.officialSourceUrl} onChange={set('officialSourceUrl')} /></Field>
        <Field label="Notification PDF URL"><input className="input" value={form.notificationPdfUrl} onChange={set('notificationPdfUrl')} /></Field>
      </div>

      {preview && <div className="card p-4"><p className="label">Preview (list card)</p><div className="max-w-md"><JobCard job={{ ...form, slug: '#', applicationStatus: 'open' }} /></div></div>}

      <div className="sticky bottom-0 flex flex-wrap gap-2 border-t bg-slate-100/95 py-3">
        <button className="btn-primary" disabled={busy}>Save</button>
        <button type="button" className="btn-secondary" onClick={() => setPreview(!preview)}>{preview ? 'Hide preview' : 'Preview'}</button>
        {!isNew && job?.status !== 'published' && <button type="button" className="btn bg-green-600 text-white hover:bg-green-700" disabled={busy} onClick={() => action('publish', 'Published. It is now visible on the public site.')}>Approve &amp; Publish</button>}
        {!isNew && job?.status === 'published' && <button type="button" className="btn-secondary" disabled={busy} onClick={() => action('unpublish', 'Moved back to draft.')}>Unpublish</button>}
        {!isNew && <button type="button" className="btn-secondary" disabled={busy} onClick={() => action('verify', 'Marked as verified today.')}>Mark verified</button>}
        {!isNew && <button type="button" className="btn-secondary" disabled={busy} onClick={() => action('close', 'Marked as closed.')}>Close</button>}
        {!isNew && <button type="button" className="btn-secondary" disabled={busy} onClick={() => action('archive', 'Archived.')}>Archive</button>}
        {!isNew && isAdmin && <button type="button" className="btn-danger" disabled={busy} onClick={remove}>Delete</button>}
        <Link to="/admin/jobs" className="btn-secondary ml-auto">Back</Link>
      </div>
    </form>
  );
}
