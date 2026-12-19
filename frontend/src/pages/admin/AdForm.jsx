import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../../services/api.js';
import { AD_PLACEMENT_LABELS, toInputDate, safeUrl } from '../../utils/format.js';

const today = () => new Date().toISOString().slice(0, 10);
const plus = (d) => new Date(Date.now() + d * 86400000).toISOString().slice(0, 10);

export default function AdForm() {
  const { id } = useParams();
  const isNew = !id || id === 'new';
  const navigate = useNavigate();
  const [form, setForm] = useState({ title: '', advertiserName: '', description: '', ctaText: 'Learn more', imageUrl: '', destinationUrl: '', placement: 'homepage_banner', startAt: today(), endAt: plus(30), priority: 0, status: 'active' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (isNew) return;
    api.get(`/admin/ads/${id}`).then(({ ad }) => setForm({ ...ad, startAt: toInputDate(ad.startAt), endAt: toInputDate(ad.endAt) })).catch((e) => setError(e.message));
  }, [id, isNew]);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const upload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const fd = new FormData();
      fd.append('image', file);
      const d = await api.upload('/admin/ads/upload-image', fd);
      setForm((f) => ({ ...f, imageUrl: d.imageUrl }));
    } catch (err) { setError(err.message); }
  };

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const body = {
        title: form.title, advertiserName: form.advertiserName, description: form.description || '', ctaText: form.ctaText || 'Learn more',
        imageUrl: form.imageUrl || '', destinationUrl: form.destinationUrl, placement: form.placement,
        startAt: new Date(form.startAt).toISOString(), endAt: new Date(`${form.endAt}T23:59:59Z`).toISOString(),
        priority: Number(form.priority) || 0, status: form.status,
      };
      if (isNew) await api.post('/admin/ads', body); else await api.patch(`/admin/ads/${id}`, body);
      navigate('/admin/ads');
    } catch (err) { setError(err.message); } finally { setBusy(false); }
  };

  const previewHref = safeUrl(form.destinationUrl);

  return (
    <form onSubmit={submit} className="mx-auto max-w-2xl space-y-4">
      <h1 className="text-2xl font-bold">{isNew ? 'New advertisement' : 'Edit advertisement'}</h1>
      {error && <p className="rounded bg-red-50 p-2 text-sm text-red-700">{error}</p>}
      <div className="card grid gap-4 p-5 md:grid-cols-2">
        <div><label className="label">Title *</label><input className="input" required value={form.title} onChange={set('title')} /></div>
        <div><label className="label">Advertiser name *</label><input className="input" required value={form.advertiserName} onChange={set('advertiserName')} /></div>
        <div className="md:col-span-2"><label className="label">Description</label><textarea className="input" rows={2} maxLength={400} value={form.description} onChange={set('description')} /></div>
        <div><label className="label">Call-to-action text</label><input className="input" maxLength={40} value={form.ctaText} onChange={set('ctaText')} /></div>
        <div><label className="label">Destination URL *</label><input className="input" type="url" required placeholder="https://…" value={form.destinationUrl} onChange={set('destinationUrl')} /></div>
        <div><label className="label">Placement</label><select className="input" value={form.placement} onChange={set('placement')}>{Object.entries(AD_PLACEMENT_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
        <div><label className="label">Priority (higher shows first)</label><input className="input" type="number" min="0" max="1000" value={form.priority} onChange={set('priority')} /></div>
        <div><label className="label">Start date</label><input className="input" type="date" required value={form.startAt} onChange={set('startAt')} /></div>
        <div><label className="label">End date</label><input className="input" type="date" required value={form.endAt} onChange={set('endAt')} /></div>
        <div><label className="label">Status</label><select className="input" value={form.status} onChange={set('status')}><option value="active">Active</option><option value="paused">Paused</option><option value="archived">Archived</option></select></div>
        <div><label className="label">Image (JPG/PNG/WebP, max 3 MB)</label><input type="file" accept="image/jpeg,image/png,image/webp" className="input" onChange={upload} /></div>
      </div>

      <div className="card p-4">
        <p className="label">Preview</p>
        <div className="flex items-center gap-4 rounded-lg border p-3">
          {form.imageUrl && <img src={form.imageUrl} alt="" className="h-16 w-24 rounded object-cover" />}
          <div>
            <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Advertisement · {form.advertiserName || 'Advertiser'}</span>
            <p className="font-medium">{form.title || 'Ad title'}</p>
            <p className="text-sm text-slate-600">{form.description}</p>
            <span className="text-sm font-medium text-brand-700">{form.ctaText} ↗ {previewHref ? '' : '(add a valid URL)'}</span>
          </div>
        </div>
      </div>

      <div className="flex gap-2"><button className="btn-primary" disabled={busy}>{busy ? 'Saving…' : 'Save ad'}</button><Link to="/admin/ads" className="btn-secondary">Cancel</Link></div>
    </form>
  );
}
