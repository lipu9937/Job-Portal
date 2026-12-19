import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const linkCls = ({ isActive }) =>
  `rounded-md px-3 py-2 text-sm font-medium ${isActive ? 'bg-brand-50 text-brand-700' : 'text-slate-600 hover:bg-slate-100'}`;

export default function Navbar() {
  const { user, logout, isStaff } = useAuth();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link to="/" className="flex items-center gap-2 text-lg font-bold text-brand-900">
          <img src="/favicon.svg" alt="" className="h-7 w-7" /> India Jobs Portal
        </Link>
        <button className="rounded-md p-2 md:hidden" aria-label="Menu" onClick={() => setOpen(!open)}>☰</button>
        <nav className={`${open ? 'flex' : 'hidden'} absolute left-0 right-0 top-full flex-col gap-1 border-b bg-white p-3 md:static md:flex md:flex-row md:items-center md:border-0 md:p-0`} onClick={() => setOpen(false)}>
          <NavLink to="/jobs?jobType=government" className={linkCls}>Government</NavLink>
          <NavLink to="/jobs?jobType=private" className={linkCls}>Private</NavLink>
          <NavLink to="/states" className={linkCls}>States &amp; UTs</NavLink>
          {user && <NavLink to="/saved" className={linkCls}>Saved</NavLink>}
          {isStaff && <NavLink to="/admin" className={linkCls}>Admin</NavLink>}
          {user ? (
            <button className="btn-secondary ml-2" onClick={() => { logout(); navigate('/'); }}>Log out</button>
          ) : (
            <>
              <NavLink to="/login" className={linkCls}>Log in</NavLink>
              <Link to="/register" className="btn-primary ml-1">Sign up</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
