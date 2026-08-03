export const QUERY_KEYS = {
  auth: {
    me: ['auth', 'me'] as const,
  },
  categories: {
    all: ['categories'] as const,
  },
  wards: {
    all: ['wards'] as const,
  },
  reports: {
    all: ['reports'] as const,
    map: (params: unknown) => ['reports', 'map', params] as const,
    detail: (reportId: string) => ['reports', 'detail', reportId] as const,
    mine: (params: unknown) => ['reports', 'mine', params] as const,
    nearby: (params: unknown) => ['reports', 'nearby', params] as const,
    messages: (reportId: string) => ['reports', reportId, 'messages'] as const,
  },
  staff: {
    reports: (params: unknown) => ['staff', 'reports', params] as const,
    detail: (reportId: string) => ['staff', 'reports', reportId] as const,
  },
  admin: {
    reports: (params: unknown) => ['admin', 'reports', params] as const,
    dashboard: (params: unknown) => ['admin', 'dashboard', params] as const,
  },
} as const;
