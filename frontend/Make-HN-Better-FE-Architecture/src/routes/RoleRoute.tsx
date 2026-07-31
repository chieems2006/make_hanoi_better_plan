import { Navigate, Outlet } from 'react-router-dom';
import { useAuthStore } from '@/store/auth.store';
import type { UserRole } from '@/types/auth.types';
export function RoleRoute({ roles }: { roles: UserRole[] }) {
  const role = useAuthStore((state) => state.user?.role);
  return role && roles.includes(role) ? <Outlet /> : <Navigate to="/" replace />;
}
