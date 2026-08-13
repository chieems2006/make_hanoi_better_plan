import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { buildLoginUrl } from './route-access';
import { RouteLoading } from './RouteLoading';

export function ProtectedRoute() {
  const location = useLocation();
  const { isAuthenticated, isInitializing } = useAuth();

  if (isInitializing) return <RouteLoading />;

  if (!isAuthenticated) {
    const currentPath = `${location.pathname}${location.search}${location.hash}`;
    return <Navigate to={buildLoginUrl(currentPath)} replace />;
  }

  return <Outlet />;
}
