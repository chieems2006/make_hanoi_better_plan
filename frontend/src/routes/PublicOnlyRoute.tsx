import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { getDefaultRouteForRole } from './route-access';
import { RouteLoading } from './RouteLoading';

/** Không cho người đã đăng nhập quay lại form login/register. */
export function PublicOnlyRoute() {
  const { user, isAuthenticated, isInitializing } = useAuth();

  if (isInitializing) return <RouteLoading />;
  if (isAuthenticated && user) {
    return <Navigate to={getDefaultRouteForRole(user.role)} replace />;
  }

  return <Outlet />;
}
