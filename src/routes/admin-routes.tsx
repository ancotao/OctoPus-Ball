import { Navigate, Route, useNavigate } from 'react-router-dom';
import { AdminShell } from '../layouts/AdminShell';
import { AdminPage } from '../pages/Admin';

function AdminRoute() {
  const navigate = useNavigate();
  return <AdminPage onExit={() => navigate('/member')} />;
}

export function AdminRoutes() {
  return (
    <Route path="/admin" element={<AdminShell />}>
      <Route index element={<AdminRoute />} />
      <Route path="*" element={<Navigate to="/admin" replace />} />
    </Route>
  );
}
