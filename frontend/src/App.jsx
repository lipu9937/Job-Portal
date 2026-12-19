import { Routes, Route, Navigate } from 'react-router-dom';
import PublicLayout from './layouts/PublicLayout.jsx';
import AdminLayout from './layouts/AdminLayout.jsx';
import { RequireAuth, RequireStaff } from './components/RouteGuards.jsx';
import Home from './pages/public/Home.jsx';
import Jobs from './pages/public/Jobs.jsx';
import JobDetail from './pages/public/JobDetail.jsx';
import States from './pages/public/States.jsx';
import Saved from './pages/public/Saved.jsx';
import StaticPage from './pages/public/StaticPage.jsx';
import { Login, Register } from './pages/public/Auth.jsx';
import Dashboard from './pages/admin/Dashboard.jsx';
import AdminJobs from './pages/admin/AdminJobs.jsx';
import JobForm from './pages/admin/JobForm.jsx';
import UploadPdf from './pages/admin/UploadPdf.jsx';
import AdminAds from './pages/admin/AdminAds.jsx';
import AdForm from './pages/admin/AdForm.jsx';
import { Users, AuditLog, Reports, SitePages } from './pages/admin/AdminMisc.jsx';

export default function App() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/jobs" element={<Jobs />} />
        <Route path="/jobs/:slug" element={<JobDetail />} />
        <Route path="/states" element={<States />} />
        <Route path="/state/:stateName" element={<Jobs />} />
        <Route path="/page/:slug" element={<StaticPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/saved" element={<RequireAuth><Saved /></RequireAuth>} />
      </Route>

      <Route path="/admin" element={<RequireStaff><AdminLayout /></RequireStaff>}>
        <Route index element={<Dashboard />} />
        <Route path="jobs" element={<AdminJobs />} />
        <Route path="jobs/upload" element={<UploadPdf />} />
        <Route path="jobs/new" element={<JobForm />} />
        <Route path="jobs/:id" element={<JobForm />} />
        <Route path="ads" element={<AdminAds />} />
        <Route path="ads/new" element={<AdForm />} />
        <Route path="ads/:id" element={<AdForm />} />
        <Route path="reports" element={<Reports />} />
        <Route path="pages" element={<RequireStaff adminOnly><SitePages /></RequireStaff>} />
        <Route path="users" element={<RequireStaff adminOnly><Users /></RequireStaff>} />
        <Route path="audit" element={<RequireStaff adminOnly><AuditLog /></RequireStaff>} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
