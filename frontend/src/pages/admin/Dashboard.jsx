import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { api } from '../../services/api.js';
import { fmtDate, fmtDateTime } from '../../utils/format.js';

const Stat = ({ label, value, to }) => (
  <Link to={to || '#'} className="card p-4 hover:border-brand-500">
    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</p>
    <p className="mt-1 text-2xl font-bold text-slate-900">{value ?? 0}</p>
  </Link>
);

function Chart({ title, data }) {
  return (
    <div className="card p-4">
      <h3 className="mb-2 text-sm font-semibold text-slate-700">{title}</h3>
      {data.length === 0 ? <p className="py-8 text-center text-sm text-slate-400">No data yet</p> : (
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={data} margin={{ left: -20 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="name" tick={{ fontSize: 11 }} interval={0} angle={-25} textAnchor="end" height={60} />
            <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
            <Tooltip />
            <Bar dataKey="count" fill="#2563eb" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}

export default function Dashboard() {
  const [d, setD] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => { api.get('/admin/dashboard').then(setD).catch((e) => setError(e.message)); }, []);

  if (error) return <p className="text-red-600">{error}</p>;
  if (!d) return <p className="text-slate-500">Loading…</p>;
  const t = d.totals;
  const adTotals = d.ads.reduce((a, x) => ({ impressions: a.impressions + x.impressions, clicks: a.clicks + x.clicks }), { impressions: 0, clicks: 0 });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Dashboard</h1>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4 lg:grid-cols-6">
        <Stat label="Total jobs" value={t.total} to="/admin/jobs" />
        <Stat label="Published" value={t.published} to="/admin/jobs?status=published" />
        <Stat label="Drafts" value={t.draft} to="/admin/jobs?status=draft" />
        <Stat label="Pending review" value={t.pendingReview} to="/admin/jobs?status=pending_review" />
        <Stat label="Expired" value={t.expired} to="/admin/jobs?status=expired" />
        <Stat label="Open reports" value={t.openReports} to="/admin/reports" />
        <Stat label="Government" value={d.byType.government} />
        <Stat label="Private" value={d.byType.private} />
        <Stat label="Ad impressions" value={adTotals.impressions} to="/admin/ads" />
        <Stat label="Ad clicks" value={adTotals.clicks} to="/admin/ads" />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Chart title="Published jobs by state (top 10)" data={d.byState} />
        <Chart title="Published jobs by category" data={d.byCategory} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="card p-4">
          <h3 className="mb-2 text-sm font-semibold text-slate-700">Closing in the next 7 days</h3>
          {d.closingSoon.length === 0 ? <p className="text-sm text-slate-400">None</p> : (
            <ul className="divide-y text-sm">
              {d.closingSoon.map((j) => (
                <li key={j._id} className="flex justify-between gap-2 py-2">
                  <Link className="text-brand-700 hover:underline" to={`/admin/jobs/${j._id}`}>{j.title}</Link>
                  <span className="whitespace-nowrap text-slate-500">{fmtDate(j.lastDate)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="card p-4">
          <h3 className="mb-2 text-sm font-semibold text-slate-700">Recent admin activity</h3>
          {d.recentActivity.length === 0 ? <p className="text-sm text-slate-400">No activity yet</p> : (
            <ul className="divide-y text-sm">
              {d.recentActivity.map((a) => (
                <li key={a._id} className="py-2">
                  <span className="font-medium">{a.action}</span> <span className="text-slate-500">by {a.adminEmail || 'unknown'}</span>
                  <div className="text-xs text-slate-400">{fmtDateTime(a.createdAt)}</div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
