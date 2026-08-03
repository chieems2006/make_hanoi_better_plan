import type { UserRole } from '@/types/auth.types';

export const USER_ROLES = ['CITIZEN', 'STAFF', 'ADMIN'] as const satisfies readonly UserRole[];

export const USER_ROLE_LABELS = {
  CITIZEN: 'Người dân',
  STAFF: 'Nhân viên xử lý',
  ADMIN: 'Quản trị viên',
} as const satisfies Record<UserRole, string>;
