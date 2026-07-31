import { Navigate, Outlet } from 'react-router-dom';
export function ProtectedRoute() {
  const hasSession = Boolean(sessionStorage.getItem('accessToken'));
  return hasSession ? <Outlet /> : <Navigate to="/login" replace />;
}
