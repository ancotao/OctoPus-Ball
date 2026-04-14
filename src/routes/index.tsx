import { Routes } from 'react-router-dom';
import { AdminRoutes } from './admin-routes';
import { MemberRoutes } from './member-routes';

export function AppRoutes() {
  return (
    <Routes>
      {MemberRoutes()}
      {AdminRoutes()}
    </Routes>
  );
}
