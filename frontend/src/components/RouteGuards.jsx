import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export function RequireAuth({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <p className="p-8 text-center text-slate-500">Loading…</p>;
  if (!user) return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  return children;
}

export function RequireStaff({ children, adminOnly = false }) {
  const { user, loading, isStaff, isAdmin } = useAuth();
  const location = useLocation();
  if (loading) return <p className="p-8 text-center text-slate-500">Loading…</p>;
  if (!user) return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  if (!isStaff || (adminOnly && !isAdmin)) {
    return <p className="p-8 text-center text-red-600">You do not have permission to view this page.</p>;
  }
  return children;
}
