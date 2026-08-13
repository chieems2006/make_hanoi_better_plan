export const ROUTES = {
  HOME: '/',
  INTRO: '/intro',
  LOGIN: '/login',
  REGISTER: '/register',
  CREATE_REPORT: '/reports/new',
  REPORT_DETAIL: '/reports/:id',
  MY_REPORTS: '/my-reports',

  STAFF_TASKS: '/staff/tasks',

  ADMIN_DASHBOARD: '/admin/dashboard',
  ADMIN_REPORTS: '/admin/reports',
  ADMIN_SETTINGS: '/admin/settings',
  ADMIN_USERS: '/admin/users',
  ADMIN_AUDIT_LOGS: '/admin/audit-logs',

  NOT_FOUND: '*',
} as const;

export const ROUTE_QUERY_KEYS = {
  REPORT_ID: 'reportId',
  STORY_TAB: 'tab',
  SEARCH: 'q',
  CATEGORY: 'category',
  STATUS: 'status',
  WARD: 'ward',
  PRIORITY: 'priority',
  LATITUDE: 'lat',
  LONGITUDE: 'lng',
  ZOOM: 'zoom',
} as const;
