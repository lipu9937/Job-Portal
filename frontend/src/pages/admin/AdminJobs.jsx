import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../../services/api.js';
import { useAuth } from '../../context/AuthContext.jsx';
import StatusBadge from '../../components/StatusBadge.jsx';
import Pagination from '../../components/Pagination.jsx';
import { fmtDate } from '../../utils/format.js';

const STATUSES = ['draft', 'pending_review', 'published', 'closed', 'expired', 'archived'];

export default function AdminJobs() {
  const { isAdmin } = useAuth();
  const [params, setParams] = useSearchParams();
  const [data, setData] = useState({ items: [], total: 0, page: 1, pages: 1 });
  const [error, setError] = useState('');
  const [q, setQ] = useState(params.get('q') || '');
  const key = params.toString();

  const load = () => api.get(`/admin/jobs${api.qs(Object.fromEntries(params))}`).then(setData).catch((e) => setError(e.message));
  useEffect(() => { load(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [key]);

  const set = (k, v) => { const n = new URLSearchParams(params); v ? n.set(k, v) : n.delete(k); n.delete('page'); setParams(n); };

  const act = async (id, action) => {
    try { await api.patch(`/admin/jobs/${id}/${action}`); load(); } catch (e) { alert(e.message); }
  };
  const remove = async (id, title) => {
    if (!confirm(`Delete "${title}" permanently?`)) return;
    try { await api.del(`/admin/jobs/${id}`); load(); } catch (e) { alert(e.message); }
  };

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-bold">Job posts</h1>
        <div className="flex gap-2">
          <Link to="/admin/jobs/upload" className="btn-secondary">Upload PDF</Link>
          <Link to="/admin/jobs/new" className="btn-primary">+ New job</Link>
        </div>
      </div>
      <div className="card mb-4 flex flex-wrap gap-2 p-3">
        <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); set('q', q); }}>
          <input className="input" placeholder="Search…" value={q} onChange={(e) => setQ(e.target.value)} />
          <button className="btn-secondary">Search</button>
        </form>
        <select className="input !w-auto" value={params.get('status') || ''} onChange={(e) => set('status', e.target.value)}>
          <option value="">All statuses</option>
          {STATUSES.map((s) => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
        </select>
        <select className="input !w-auto" value={params.get('jobType') || ''} onChange={(e) => set('jobType', e.target.value)}>
          <option value="">Gov &amp; private</option><option value="government">Government</option><option value="private">Private</option>
        </select>
      </div>
      {error && <p className="mb-3 text-red-600">{error}</p>}
      <div className="card overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b bg-slate-50 text-xs uppercase text-slate-500">
            <tr><th className="p-3">Title</th><th className="p-3">State</th><th className="p-3">Type</th><th className="p-3">Last date</th><th className="p-3">Status</th><th className="p-3">Actions</th></tr>
          </thead>
          <tbody className="divide-y">
            {data.items.map((j) => (
              <tr key={j._id}>
                <td className="p-3"><Link className="font-medium text-brand-700 hover:underline" to={`/admin/jobs/${j._id}`}>{j.title}</Link><div className="text-xs text-slate-500">{j.organization}</div></td>
                <td className="p-3">{j.state || '—'}</td>
                <td className="p-3 capitalize">{j.jobType}</td>
                <td className="p-3 whitespace-nowrap">{fmtDate(j.lastDate) || '—'}</td>
                <td className="p-3"><StatusBadge status={j.status === 'published' ? j.applicationStatus : j.status} /></td>
                <td className="p-3 whitespace-nowrap text-xs">
                  {j.status !== 'published' && <button className="mr-2 text-green-700 underline" onClick={() => act(j._id, 'publish')}>Publish</button>}
                  {j.status === 'published' && <button className="mr-2 text-amber-700 underline" onClick={() => act(j._id, 'unpublish')}>Unpublish</button>}
                  {j.status !== 'archived' && <button className="mr-2 text-slate-600 underline" onClick={() => act(j._id, 'archive')}>Archive</button>}
                  {isAdmin && <button className="text-red-600 underline" onClick={() => remove(j._id, j.title)}>Delete</button>}
                </td>
              </tr>
            ))}
            {data.items.length === 0 && <tr><td colSpan={6} className="p-6 text-center text-slate-500">No jobs found.</td></tr>}
          </tbody>
        </table>
      </div>
      <Pagination page={data.page} pages={data.pages} onChange={(p) => { const n = new URLSearchParams(params); n.set('page', p); setParams(n); }} />
    </div>
  );
}
