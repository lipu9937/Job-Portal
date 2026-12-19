import { useEffect, useState } from 'react';
import { api } from '../../services/api.js';
import JobCard from '../../components/JobCard.jsx';
import { useAuth } from '../../context/AuthContext.jsx';

export default function Saved() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [prefMsg, setPrefMsg] = useState('');
  const [consent, setConsent] = useState(!!user?.alertConsent);

  useEffect(() => { api.get('/saved').then((d) => setItems(d.items)).finally(() => setLoading(false)); }, []);

  const remove = async (slug) => {
    await api.del(`/saved/${slug}`);
    setItems((prev) => prev.filter((j) => j.slug !== slug));
  };
  const savePrefs = async () => {
    await api.patch('/auth/preferences', { alertConsent: consent });
    setPrefMsg('Preferences saved.');
  };

  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold">Saved jobs</h1>
      <div className="card mb-6 flex flex-wrap items-center gap-3 p-4 text-sm">
        <label className="flex items-center gap-2"><input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} /> I agree to receive job alerts by email (alerts are not sent in this starter version)</label>
        <button className="btn-secondary" onClick={savePrefs}>Save</button>
        {prefMsg && <span className="text-slate-600">{prefMsg}</span>}
      </div>
      {loading ? <p>Loading…</p> : items.length === 0 ? <p className="card p-6 text-center text-slate-600">You have not saved any jobs yet.</p> : (
        <div className="grid gap-4 md:grid-cols-2">
          {items.map((j) => (
            <div key={j._id}>
              <JobCard job={j} />
              <button className="mt-1 text-xs text-red-600 underline" onClick={() => remove(j.slug)}>Remove</button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
