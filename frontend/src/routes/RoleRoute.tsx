import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import type { UserRole } from '@/types/auth.types';
import { buildLoginUrl, getDefaultRouteForRole } from './route-access';
import { RouteLoading } from './RouteLoading';

interface RoleRouteProps {
  roles: readonly UserRole[];
}

/**
 * Chỉ điều hướng giao diện theo role. Backend vẫn phải RBAC và kiểm tra quyền theo từng ticket.
 */
export function RoleRoute({ roles }: RoleRouteProps) {
  const location = useLocation();
  const { user, isAuthenticated, isInitializing } = useAuth();

  if (isInitializing) return <RouteLoading />;

  if (!isAuthenticated || !user) {
    const currentPath = `${location.pathname}${location.search}${location.hash}`;
    return <Navigate to={buildLoginUrl(currentPath)} replace />;
  }

  if (!roles.includes(user.role)) {
    return (
      <Navigate
        to={getDefaultRouteForRole(user.role)}
        replace
        state={{ accessDeniedFrom: location.pathname }}
      />
    );
  }

  return <Outlet />;
}
