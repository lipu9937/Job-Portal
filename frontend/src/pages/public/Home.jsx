import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../../services/api.js';
import JobCard from '../../components/JobCard.jsx';
import AdSlot from '../../components/AdSlot.jsx';

function Section({ title, to, items }) {
  if (!items.length) return null;
  return (
    <section className="mt-10">
      <div className="mb-3 flex items-baseline justify-between">
        <h2 className="text-xl font-semibold text-slate-900">{title}</h2>
        {to && <Link to={to} className="text-sm font-medium text-brand-700 hover:underline">View all →</Link>}
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {items.map((j) => <JobCard key={j._id} job={j} />)}
      </div>
    </section>
  );
}

const QUICK = [
  ['Government jobs', '/jobs?jobType=government'],
  ['Private jobs', '/jobs?jobType=private'],
  ['State jobs', '/jobs?recruitmentLevel=state&jobType=government'],
  ['Central government', '/jobs?recruitmentLevel=central'],
  ['Latest jobs', '/jobs?sort=newest'],
];

export default function Home() {
  const [q, setQ] = useState('');
  const [data, setData] = useState({ featured: [], latest: [], closing: [] });
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    Promise.all([api.get('/jobs/featured'), api.get('/jobs/latest?limit=6'), api.get('/jobs/closing-soon?limit=6')])
      .then(([f, l, c]) => setData({ featured: f.items, latest: l.items, closing: c.items }))
      .catch((e) => setError(e.message));
  }, []);

  return (
    <div>
      <section className="rounded-2xl bg-gradient-to-br from-brand-700 to-brand-900 px-6 py-10 text-white md:py-14">
        <h1 className="max-w-2xl text-3xl font-bold leading-tight md:text-4xl">Government and private jobs across every Indian state and UT</h1>
        <p className="mt-3 max-w-2xl text-blue-100">Read the eligibility and dates here, then apply on the official website.</p>
        <form onSubmit={(e) => { e.preventDefault(); navigate(`/jobs?q=${encodeURIComponent(q)}`); }} className="mt-6 flex max-w-2xl gap-2">
          <input className="input !border-transparent text-slate-900" placeholder="Search job title, department, company…" value={q} onChange={(e) => setQ(e.target.value)} />
          <button className="btn bg-amber-400 text-slate-900 hover:bg-amber-300">Search</button>
        </form>
        <div className="mt-5 flex flex-wrap gap-2">
          {QUICK.map(([label, to]) => (
            <Link key={label} to={to} className="rounded-full bg-white/15 px-3 py-1 text-sm hover:bg-white/25">{label}</Link>
          ))}
        </div>
      </section>

      <AdSlot placement="homepage_banner" className="mt-6" />

      {error && <p className="mt-6 rounded-lg bg-red-50 p-3 text-sm text-red-700">Could not load jobs: {error}. Is the backend running?</p>}

      <Section title="Featured jobs" items={data.featured} />
      <Section title="Recently added" to="/jobs" items={data.latest} />
      <Section title="Closing soon" to="/jobs?sort=lastDate" items={data.closing} />

      {!error && !data.latest.length && (
        <p className="mt-10 rounded-lg bg-white p-6 text-center text-slate-600 card">No published jobs yet. Log in to the admin panel to add some.</p>
      )}

      <section className="mt-10 rounded-xl bg-white p-5 text-sm text-slate-600 card">
        <h2 className="mb-1 font-semibold text-slate-900">Browse by state / Union Territory</h2>
        <p>Pick your state to see government and private vacancies near you. <Link className="font-medium text-brand-700 hover:underline" to="/states">See all 36 states &amp; UTs →</Link></p>
      </section>
    </div>
  );
}
