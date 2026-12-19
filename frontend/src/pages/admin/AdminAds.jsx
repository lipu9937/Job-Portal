import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../services/api.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { AD_PLACEMENT_LABELS, fmtDate } from '../../utils/format.js';

export default function AdminAds() {
  const { isAdmin } = useAuth();
  const [items, setItems] = useState([]);
  const [error, setError] = useState('');
  const load = () => api.get('/admin/ads').then((d) => setItems(d.items)).catch((e) => setError(e.message));
  useEffect(() => { load(); }, []);

  const setStatus = async (id, status) => { await api.patch(`/admin/ads/${id}`, { status }); load(); };
  const remove = async (id) => { if (confirm('Delete this ad permanently?')) { await api.del(`/admin/ads/${id}`); load(); } };

  const live = (a) => a.status === 'active' && new Date(a.startAt) <= new Date() && new Date(a.endAt) >= new Date();

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Advertisements</h1>
        <Link to="/admin/ads/new" className="btn-primary">+ New ad</Link>
      </div>
      {error && <p className="text-red-600">{error}</p>}
      <div className="card overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b bg-slate-50 text-xs uppercase text-slate-500">
            <tr><th className="p-3">Ad</th><th className="p-3">Placement</th><th className="p-3">Schedule</th><th className="p-3">Priority</th><th className="p-3">Views</th><th className="p-3">Clicks</th><th className="p-3">State</th><th className="p-3">Actions</th></tr>
          </thead>
          <tbody className="divide-y">
            {items.map((a) => (
              <tr key={a._id}>
                <td className="p-3"><Link className="font-medium text-brand-700 hover:underline" to={`/admin/ads/${a._id}`}>{a.title}</Link><div className="text-xs text-slate-500">{a.advertiserName}</div></td>
                <td className="p-3">{AD_PLACEMENT_LABELS[a.placement]}</td>
                <td className="p-3 whitespace-nowrap">{fmtDate(a.startAt)} → {fmtDate(a.endAt)}</td>
                <td className="p-3">{a.priority}</td>
                <td className="p-3">{a.impressions}</td>
                <td className="p-3">{a.clicks}</td>
                <td className="p-3">{live(a) ? <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs text-green-800">Showing</span> : <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs">{a.status === 'active' ? 'Scheduled / ended' : a.status}</span>}</td>
                <td className="p-3 whitespace-nowrap text-xs">
                  {a.status === 'active' ? <button className="mr-2 underline" onClick={() => setStatus(a._id, 'paused')}>Pause</button> : <button className="mr-2 underline" onClick={() => setStatus(a._id, 'active')}>Activate</button>}
                  {a.status !== 'archived' && <button className="mr-2 underline" onClick={() => setStatus(a._id, 'archived')}>Archive</button>}
                  {isAdmin && <button className="text-red-600 underline" onClick={() => remove(a._id)}>Delete</button>}
                </td>
              </tr>
            ))}
            {items.length === 0 && <tr><td colSpan={8} className="p-6 text-center text-slate-500">No ads yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
