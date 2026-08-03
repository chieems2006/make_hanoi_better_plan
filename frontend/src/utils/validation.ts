import { MESSAGE_VALIDATION, REPORT_VALIDATION } from '@/constants/validation.constants';

export function validateReportTitle(value: string): string | null {
  const length = value.trim().length;
  if (length < REPORT_VALIDATION.title.minLength || length > REPORT_VALIDATION.title.maxLength) {
    return `Tiêu đề phải từ ${REPORT_VALIDATION.title.minLength}-${REPORT_VALIDATION.title.maxLength} ký tự.`;
  }
  return null;
}

export function validateReportDescription(value: string): string | null {
  const length = value.trim().length;
  if (length < REPORT_VALIDATION.description.minLength || length > REPORT_VALIDATION.description.maxLength) {
    return `Mô tả phải từ ${REPORT_VALIDATION.description.minLength}-${REPORT_VALIDATION.description.maxLength} ký tự.`;
  }
  return null;
}

export function validateMessage(value: string): string | null {
  const length = value.trim().length;
  if (length < MESSAGE_VALIDATION.minLength || length > MESSAGE_VALIDATION.maxLength) {
    return `Nội dung phải từ ${MESSAGE_VALIDATION.minLength}-${MESSAGE_VALIDATION.maxLength} ký tự.`;
  }
  return null;
}

export function isEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}
