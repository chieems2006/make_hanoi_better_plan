import type { ReportPriority } from '@/types/report.types';

export const REPORT_PRIORITY_LABELS: Record<ReportPriority, string> = {
  low: 'Thấp',
  medium: 'Cần chú ý',
  high: 'Cao',
  urgent: 'Rất khẩn cấp',
};
