import { useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { api } from '../../services/api.js';
import JobCard from '../../components/JobCard.jsx';
import JobFilters from '../../components/JobFilters.jsx';
import Pagination from '../../components/Pagination.jsx';
import AdSlot from '../../components/AdSlot.jsx';

/** Used for both /jobs and /state/:name (state pages lock the state filter). */
export default function Jobs() {
  const { stateName } = useParams();
  const [params, setParams] = useSearchParams();
  const [data, setData] = useState({ items: [], total: 0, page: 1, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const values = Object.fromEntries(params.entries());
  if (stateName) values.state = stateName;

  const key = params.toString() + '|' + (stateName || '');
  useEffect(() => {
    setLoading(true);
    setError('');
    api.get(`/jobs${api.qs({ ...values, limit: 12 })}`)
      .then(setData)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const onChange = (next) => {
    const clean = Object.fromEntries(Object.entries(next).filter(([k, v]) => v !== '' && v != null && !(k === 'state' && stateName)));
    setParams(clean);
  };

  const gov = data.items.filter((j) => j.jobType === 'government');
  const priv = data.items.filter((j) => j.jobType === 'private');
  const split = !values.jobType && stateName;

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_260px]">
      <div>
        <h1 className="mb-4 text-2xl font-bold text-slate-900">{stateName ? `Jobs in ${stateName}` : 'All jobs'}</h1>
        <JobFilters values={values} onChange={onChange} hideState={!!stateName} />
        <p className="my-4 text-sm text-slate-600">{loading ? 'Loading…' : `${data.total} job${data.total === 1 ? '' : 's'} found`}</p>
        {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}

        {split ? (
          <>
            {gov.length > 0 && <h2 className="mb-2 font-semibold text-slate-800">Government</h2>}
            <div className="grid gap-4 md:grid-cols-2">{gov.map((j) => <JobCard key={j._id} job={j} />)}</div>
            {priv.length > 0 && <h2 className="mb-2 mt-6 font-semibold text-slate-800">Private</h2>}
            <div className="grid gap-4 md:grid-cols-2">{priv.map((j) => <JobCard key={j._id} job={j} />)}</div>
          </>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">{data.items.map((j) => <JobCard key={j._id} job={j} />)}</div>
        )}

        {!loading && !error && data.items.length === 0 && (
          <p className="card p-6 text-center text-slate-600">No jobs match these filters.</p>
        )}
        <Pagination page={data.page} pages={data.pages} onChange={(p) => onChange({ ...values, page: p })} />
        <AdSlot placement="job_list" className="mt-6" />
      </div>
      <aside className="space-y-4">
        <AdSlot placement="sidebar" limit={2} />
      </aside>
    </div>
  );
}
