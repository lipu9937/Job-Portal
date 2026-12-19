import { useEffect, useState } from 'react';
import { api } from '../services/api.js';

export default function JobFilters({ values, onChange, hideState = false }) {
  const [meta, setMeta] = useState({ categories: [], qualifications: [], employmentTypes: [] });
  const [states, setStates] = useState([]);
  const [q, setQ] = useState(values.q || '');

  useEffect(() => {
    api.get('/jobs/categories').then(setMeta).catch(() => {});
    api.get('/jobs/states').then((d) => setStates(d.states)).catch(() => {});
  }, []);
  useEffect(() => setQ(values.q || ''), [values.q]);

  const set = (key) => (e) => onChange({ ...values, [key]: e.target.value, page: 1 });

  return (
    <div className="card space-y-3 p-4">
      <form onSubmit={(e) => { e.preventDefault(); onChange({ ...values, q, page: 1 }); }} className="flex gap-2">
        <input className="input" placeholder="Search title, department, company…" value={q} onChange={(e) => setQ(e.target.value)} />
        <button className="btn-primary" type="submit">Search</button>
      </form>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <select className="input" value={values.jobType || ''} onChange={set('jobType')}>
          <option value="">Government &amp; private</option>
          <option value="government">Government</option>
          <option value="private">Private</option>
        </select>
        {!hideState && (
          <select className="input" value={values.state || ''} onChange={set('state')}>
            <option value="">All states / UTs</option>
            {states.map((s) => <option key={s.name} value={s.name}>{s.name}</option>)}
          </select>
        )}
        <select className="input" value={values.category || ''} onChange={set('category')}>
          <option value="">All categories</option>
          {meta.categories.map((c) => <option key={c}>{c}</option>)}
        </select>
        <select className="input" value={values.qualification || ''} onChange={set('qualification')}>
          <option value="">Any qualification</option>
          {meta.qualifications.map((c) => <option key={c}>{c}</option>)}
        </select>
        <select className="input" value={values.employmentType || ''} onChange={set('employmentType')}>
          <option value="">Any employment type</option>
          {meta.employmentTypes.map((c) => <option key={c}>{c}</option>)}
        </select>
        <select className="input" value={values.status || 'published'} onChange={set('status')}>
          <option value="published">Open / upcoming</option>
          <option value="expired">Expired</option>
          <option value="closed">Closed</option>
        </select>
        <select className="input" value={values.sort || 'newest'} onChange={set('sort')}>
          <option value="newest">Newest first</option>
          <option value="lastDate">Last date (soonest)</option>
        </select>
        <button className="btn-secondary" onClick={() => onChange({ page: 1, ...(hideState ? { state: values.state } : {}) })}>Clear filters</button>
      </div>
    </div>
  );
}
