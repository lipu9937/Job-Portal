import { NavLink, Outlet, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const items = [
  ['/admin', 'Dashboard', true],
  ['/admin/jobs', 'Job posts'],
  ['/admin/jobs/upload', 'Upload PDF'],
  ['/admin/ads', 'Advertisements'],
  ['/admin/reports', 'Reports'],
  ['/admin/pages', 'Site pages'],
  ['/admin/users', 'Users', false, true],
  ['/admin/audit', 'Audit log', false, true],
];

export default function AdminLayout() {
  const { user, isAdmin } = useAuth();
  return (
    <div className="min-h-screen bg-slate-100 md:flex">
      <aside className="bg-brand-900 p-4 text-white md:min-h-screen md:w-56">
        <Link to="/" className="mb-4 block text-lg font-bold">India Jobs Admin</Link>
        <nav className="flex flex-wrap gap-1 md:flex-col">
          {items.filter(([, , , adminOnly]) => !adminOnly || isAdmin).map(([to, label, end]) => (
            <NavLink key={to} to={to} end={end} className={({ isActive }) => `rounded-md px-3 py-2 text-sm ${isActive ? 'bg-white/20 font-semibold' : 'hover:bg-white/10'}`}>
              {label}
            </NavLink>
          ))}
        </nav>
        <p className="mt-6 hidden text-xs text-blue-200 md:block">{user?.email}<br />Role: {user?.role}</p>
        <Link to="/" className="mt-2 hidden text-xs text-blue-200 underline md:block">← View public site</Link>
      </aside>
      <main className="flex-1 overflow-x-auto p-4 md:p-6"><Outlet /></main>
    </div>
  );
}
