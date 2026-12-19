import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../services/api.js';
import Pagination from '../../components/Pagination.jsx';
import { fmtDateTime } from '../../utils/format.js';

export function Users() {
  const [data, setData] = useState({ items: [], page: 1, pages: 1 });
  const [page, setPage] = useState(1);
  const [error, setError] = useState('');
  const load = () => api.get(`/admin/users?page=${page}`).then(setData).catch((e) => setError(e.message));
  useEffect(() => { load(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [page]);

  const update = async (id, body) => { try { await api.patch(`/admin/users/${id}/status`, body); load(); } catch (e) { alert(e.message); } };

  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold">Users</h1>
      {error && <p className="text-red-600">{error}</p>}
      <div className="card overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b bg-slate-50 text-xs uppercase text-slate-500"><tr><th className="p-3">Name</th><th className="p-3">Email</th><th className="p-3">Role</th><th className="p-3">Active</th><th className="p-3">Joined</th></tr></thead>
          <tbody className="divide-y">
            {data.items.map((u) => (
              <tr key={u._id}>
                <td className="p-3">{u.name}</td><td className="p-3">{u.email}</td>
                <td className="p-3">
                  <select className="input !w-auto !py-1" value={u.role} onChange={(e) => update(u._id, { role: e.target.value })}>
                    <option value="user">user</option><option value="editor">editor</option><option value="admin">admin</option>
                  </select>
                </td>
                <td className="p-3"><button className="underline" onClick={() => update(u._id, { isActive: !u.isActive })}>{u.isActive ? 'Active (disable)' : 'Disabled (enable)'}</button></td>
                <td className="p-3">{fmtDateTime(u.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Pagination page={data.page} pages={data.pages} onChange={setPage} />
    </div>
  );
}

export function AuditLog() {
  const [data, setData] = useState({ items: [], page: 1, pages: 1 });
  const [page, setPage] = useState(1);
  useEffect(() => { api.get(`/admin/audit-logs?page=${page}`).then(setData).catch(() => {}); }, [page]);
  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold">Audit log</h1>
      <div className="card overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b bg-slate-50 text-xs uppercase text-slate-500"><tr><th className="p-3">When</th><th className="p-3">Who</th><th className="p-3">Action</th><th className="p-3">Item</th><th className="p-3">Changes</th></tr></thead>
          <tbody className="divide-y">
            {data.items.map((l) => (
              <tr key={l._id}>
                <td className="p-3 whitespace-nowrap">{fmtDateTime(l.createdAt)}</td><td className="p-3">{l.adminEmail}</td><td className="p-3 font-medium">{l.action}</td>
                <td className="p-3 text-xs">{l.entityType} {l.entityId}</td>
                <td className="max-w-xs truncate p-3 text-xs text-slate-500" title={JSON.stringify(l.changes)}>{l.changes ? JSON.stringify(l.changes) : ''}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Pagination page={data.page} pages={data.pages} onChange={setPage} />
    </div>
  );
}

export function Reports() {
  const [items, setItems] = useState([]);
  const load = () => api.get('/admin/reports').then((d) => setItems(d.items)).catch(() => {});
  useEffect(() => { load(); }, []);
  const set = async (id, status) => { await api.patch(`/admin/reports/${id}`, { status }); load(); };
  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold">Reports of incorrect information</h1>
      <div className="space-y-3">
        {items.map((r) => (
          <div key={r._id} className="card p-4 text-sm">
            <div className="flex flex-wrap justify-between gap-2">
              <span>Job: {r.jobId ? <Link className="text-brand-700 underline" to={`/admin/jobs/${r.jobId._id}`}>{r.jobId.title}</Link> : 'deleted'}</span>
              <span className="text-xs text-slate-500">{fmtDateTime(r.createdAt)} · {r.status}</span>
            </div>
            <p className="mt-2 whitespace-pre-line">{r.message}</p>
            {r.contactEmail && <p className="mt-1 text-xs text-slate-500">Contact: {r.contactEmail}</p>}
            {r.status === 'open' && <div className="mt-2 flex gap-3 text-xs"><button className="underline" onClick={() => set(r._id, 'resolved')}>Mark resolved</button><button className="underline" onClick={() => set(r._id, 'dismissed')}>Dismiss</button></div>}
          </div>
        ))}
        {items.length === 0 && <p className="card p-6 text-center text-slate-500">No reports.</p>}
      </div>
    </div>
  );
}

const SLUGS = ['about', 'contact', 'faq', 'terms', 'privacy', 'disclaimer'];

export function SitePages() {
  const [pages, setPages] = useState({});
  const [slug, setSlug] = useState('about');
  const [form, setForm] = useState({ title: '', content: '' });
  const [msg, setMsg] = useState('');

  useEffect(() => {
    api.get('/admin/pages').then((d) => setPages(Object.fromEntries(d.items.map((p) => [p.slug, p])))).catch(() => {});
  }, []);
  useEffect(() => {
    const p = pages[slug];
    setForm({ title: p?.title || slug.charAt(0).toUpperCase() + slug.slice(1), content: p?.content || '' });
    setMsg('');
  }, [slug, pages]);

  const save = async (e) => {
    e.preventDefault();
    try {
      const d = await api.put(`/admin/pages/${slug}`, form);
      setPages((p) => ({ ...p, [slug]: d.page }));
      setMsg('Saved.');
    } catch (err) { setMsg(err.message); }
  };

  return (
    <form onSubmit={save} className="mx-auto max-w-2xl space-y-4">
      <h1 className="text-2xl font-bold">Site pages</h1>
      <p className="text-sm text-slate-600">Plain text only. Only admins can save changes.</p>
      <select className="input" value={slug} onChange={(e) => setSlug(e.target.value)}>{SLUGS.map((s) => <option key={s}>{s}</option>)}</select>
      <div><label className="label">Title</label><input className="input" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></div>
      <div><label className="label">Content</label><textarea className="input" rows={14} value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} /></div>
      <div className="flex items-center gap-3"><button className="btn-primary">Save page</button>{msg && <span className="text-sm text-slate-600">{msg}</span>}</div>
    </form>
  );
}
