import { ROUTES } from '@/constants/routes';
import type { UserRole } from '@/types/auth.types';

export function getDefaultRouteForRole(role: UserRole) {
  switch (role) {
    case 'ADMIN':
      return ROUTES.ADMIN_DASHBOARD;
    case 'STAFF':
      return ROUTES.STAFF_TASKS;
    case 'CITIZEN':
    default:
      return ROUTES.HOME;
  }
}

/** Chỉ chấp nhận đường dẫn nội bộ để tránh open redirect sau đăng nhập. */
export function getSafeReturnUrl(returnUrl: string | null) {
  if (!returnUrl || !returnUrl.startsWith('/') || returnUrl.startsWith('//')) return null;
  return returnUrl;
}

export function buildLoginUrl(currentPath: string) {
  const params = new URLSearchParams({ returnUrl: currentPath });
  return `${ROUTES.LOGIN}?${params.toString()}`;
}
