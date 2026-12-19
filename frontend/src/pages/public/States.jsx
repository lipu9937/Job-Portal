import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../services/api.js';

const UTS = new Set(['Andaman and Nicobar Islands', 'Chandigarh', 'Dadra and Nagar Haveli and Daman and Diu', 'Delhi', 'Jammu and Kashmir', 'Ladakh', 'Lakshadweep', 'Puducherry']);

function Grid({ items }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {items.map((s) => (
        <Link key={s.name} to={`/state/${encodeURIComponent(s.name)}`} className="card flex items-center justify-between p-3 text-sm hover:border-brand-500">
          <span className="font-medium text-slate-800">{s.name}</span>
          <span className="rounded-full bg-brand-50 px-2 py-0.5 text-xs text-brand-700">{s.count}</span>
        </Link>
      ))}
    </div>
  );
}

export default function States() {
  const [states, setStates] = useState([]);
  const [error, setError] = useState('');
  useEffect(() => { api.get('/jobs/states').then((d) => setStates(d.states)).catch((e) => setError(e.message)); }, []);

  return (
    <div>
      <h1 className="mb-1 text-2xl font-bold text-slate-900">Jobs by state &amp; Union Territory</h1>
      <p className="mb-6 text-sm text-slate-600">The number shows currently published jobs.</p>
      {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      <h2 className="mb-2 font-semibold text-slate-800">All India / Central Government</h2>
      <Grid items={states.filter((s) => s.name === 'All India')} />
      <h2 className="mb-2 mt-6 font-semibold text-slate-800">States</h2>
      <Grid items={states.filter((s) => s.name !== 'All India' && !UTS.has(s.name))} />
      <h2 className="mb-2 mt-6 font-semibold text-slate-800">Union Territories</h2>
      <Grid items={states.filter((s) => UTS.has(s.name))} />
    </div>
  );
}
