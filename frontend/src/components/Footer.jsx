import { Link } from 'react-router-dom';
import AdSlot from './AdSlot.jsx';

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-8">
        <AdSlot placement="footer" className="mb-6" />
        <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-600">
          {['about', 'contact', 'faq', 'terms', 'privacy', 'disclaimer'].map((s) => (
            <Link key={s} to={`/page/${s}`} className="capitalize hover:text-brand-700">{s}</Link>
          ))}
        </div>
        <p className="mt-4 max-w-3xl text-xs leading-relaxed text-slate-500">
          India Jobs Portal is an independent job-information platform and is not affiliated with any government
          department, recruiting authority or private employer. Details can change. Always read the official
          notification and confirm everything on the recruiter&apos;s official website before applying.
        </p>
      </div>
    </footer>
  );
}
