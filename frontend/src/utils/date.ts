import { APP_CONFIG } from '@/constants/app.constants';

const dateFormatter = new Intl.DateTimeFormat(APP_CONFIG.locale, {
  dateStyle: 'medium',
  timeZone: APP_CONFIG.timeZone,
});

const dateTimeFormatter = new Intl.DateTimeFormat(APP_CONFIG.locale, {
  dateStyle: 'short',
  timeStyle: 'short',
  timeZone: APP_CONFIG.timeZone,
});

export function formatDate(value?: string | Date | null): string {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '—' : dateFormatter.format(date);
}

export function formatDateTime(value?: string | Date | null): string {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '—' : dateTimeFormatter.format(date);
}

export function isOverdue(dueAt?: string | Date | null, now = new Date()): boolean {
  if (!dueAt) return false;
  const due = new Date(dueAt);
  return !Number.isNaN(due.getTime()) && due.getTime() < now.getTime();
}

export function toIsoString(value: Date | string): string {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) throw new Error('Thời gian không hợp lệ.');
  return date.toISOString();
}
