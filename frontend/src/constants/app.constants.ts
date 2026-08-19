/**
 * Cấu hình hiển thị chung của HANOI GUARD — Make Ha Noi Better.
 * Thời gian từ API vẫn phải là UTC ISO 8601; frontend chỉ chuyển sang múi giờ hiển thị.
 */
export const APP_CONFIG = {
  name: 'HANOI GUARD',
  tagline: 'Make Ha Noi Better',
  shortName: 'HG',
  locale: 'vi-VN',
  timeZone: 'Asia/Bangkok',
  defaultPageSize: 20,
  maxPageSize: 100,
} as const;

export const APP_DATE_TIME_FORMAT = {
  date: {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  },
  dateTime: {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  },
} as const satisfies Record<
  'date' | 'dateTime',
  Intl.DateTimeFormatOptions
>;
