import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '../../services/api.js';

const FALLBACK = {
  disclaimer: ['Disclaimer', 'This website is an independent job-information platform and is not affiliated with any government department, recruiting authority, or private employer. Job details can change. Always read the official notification and confirm everything on the recruiter\'s official website before applying.'],
};

export default function StaticPage() {
  const { slug } = useParams();
  const [page, setPage] = useState(null);
  const [missing, setMissing] = useState(false);

  useEffect(() => {
    setPage(null);
    setMissing(false);
    api.get(`/pages/${slug}`)
      .then((d) => setPage(d.page))
      .catch(() => (FALLBACK[slug] ? setPage({ title: FALLBACK[slug][0], content: FALLBACK[slug][1] }) : setMissing(true)));
  }, [slug]);

  if (missing) return <p className="card p-6 text-center text-slate-600">This page has not been written yet.</p>;
  if (!page) return <p className="p-8 text-center text-slate-500">Loading…</p>;
  return (
    <article className="card mx-auto max-w-3xl p-6">
      <h1 className="mb-4 text-2xl font-bold">{page.title}</h1>
      {/* Rendered as plain text on purpose, so page content can never inject HTML or scripts. */}
      <div className="whitespace-pre-line leading-relaxed text-slate-700">{page.content}</div>
    </article>
  );
}
