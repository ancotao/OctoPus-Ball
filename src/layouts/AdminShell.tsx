import { Outlet } from 'react-router-dom';

export function AdminShell() {
  return (
    <div className="h-dvh w-screen overflow-hidden bg-surface">
      <Outlet />
    </div>
  );
}
