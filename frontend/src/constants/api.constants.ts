export const API_CONFIG = {
  normalTimeoutMs: 15_000,
  uploadTimeoutMs: 60_000,
  requestIdHeader: 'X-Request-Id',
  idempotencyKeyHeader: 'Idempotency-Key',
} as const;

export const API_ENDPOINTS = {
  health: '/health',

  auth: {
    register: '/auth/register',
    login: '/auth/login',
    refresh: '/auth/refresh',
    logout: '/auth/logout',
    me: '/auth/me',
  },

  categories: '/categories',
  wards: '/wards',

  reports: {
    list: '/reports',
    map: '/reports/map',
    nearby: '/reports/nearby',
    mine: '/reports/my',
    create: '/reports',
    detail: (reportId: string) => `/reports/${reportId}`,
    interests: (reportId: string) => `/reports/${reportId}/interests`,
    messages: (reportId: string) => `/reports/${reportId}/messages`,
    confirmation: (reportId: string) => `/reports/${reportId}/confirmation`,
  },

  staff: {
    reports: '/staff/reports',
    detail: (reportId: string) => `/staff/reports/${reportId}`,
    start: (reportId: string) => `/staff/reports/${reportId}/start`,
    progress: (reportId: string) => `/staff/reports/${reportId}/progress`,
    resolution: (reportId: string) => `/staff/reports/${reportId}/resolution`,
  },

  admin: {
    reports: '/admin/reports',
    reportDetail: (reportId: string) => `/admin/reports/${reportId}`,
    triage: (reportId: string) => `/admin/reports/${reportId}/triage`,
    assign: (reportId: string) => `/admin/reports/${reportId}/assign`,
    dashboard: '/admin/dashboard',
    categories: '/admin/categories',
    wards: '/admin/wards',
    users: '/admin/users',
    auditLogs: '/admin/audit-logs',
  },
} as const;
