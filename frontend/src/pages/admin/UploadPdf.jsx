import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../services/api.js';

export default function UploadPdf() {
  const navigate = useNavigate();
  const [file, setFile] = useState(null);
  const [meta, setMeta] = useState({ sourceName: '', officialSourceUrl: '', jobType: 'government' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    if (!file) return setError('Choose a PDF first.');
    setBusy(true);
    setError('');
    try {
      const form = new FormData();
      form.append('sourceName', meta.sourceName);
      form.append('officialSourceUrl', meta.officialSourceUrl);
      form.append('jobType', meta.jobType);
      form.append('pdf', file); // file last so text fields are parsed first
      const d = await api.upload('/admin/jobs/upload-pdf', form);
      navigate(`/admin/jobs/${d.job._id}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="card mx-auto max-w-xl space-y-4 p-6">
      <h1 className="text-2xl font-bold">Upload recruitment PDF</h1>
      <p className="text-sm text-slate-600">
        We read the PDF and create a <strong>draft</strong> with suggested details. You then check every field against the PDF and
        press <em>Approve &amp; Publish</em>. Nothing goes live automatically.
      </p>
      {error && <p className="rounded bg-red-50 p-2 text-sm text-red-700">{error}</p>}
      <div><label className="label">PDF file (max 10 MB)</label><input type="file" accept="application/pdf" className="input" onChange={(e) => setFile(e.target.files[0] || null)} /></div>
      <div><label className="label">Source name (optional)</label><input className="input" value={meta.sourceName} onChange={(e) => setMeta({ ...meta, sourceName: e.target.value })} placeholder="e.g. Commission official website" /></div>
      <div><label className="label">Source page URL (optional)</label><input className="input" type="url" value={meta.officialSourceUrl} onChange={(e) => setMeta({ ...meta, officialSourceUrl: e.target.value })} placeholder="https://…" /></div>
      <div><label className="label">Government / private</label><select className="input" value={meta.jobType} onChange={(e) => setMeta({ ...meta, jobType: e.target.value })}><option value="government">Government</option><option value="private">Private</option></select></div>
      <button className="btn-primary" disabled={busy}>{busy ? 'Reading PDF…' : 'Upload and create draft'}</button>
    </form>
  );
}
