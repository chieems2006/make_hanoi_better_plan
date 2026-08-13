import type { ReportPriority } from '@/types/report.types';

export interface ReportPriorityMeta {
  label: string;
  description: string;
  bubbleBorderColor: string;
}

export const REPORT_PRIORITIES = ['low', 'medium', 'high', 'urgent'] as const satisfies readonly ReportPriority[];

export const REPORT_PRIORITY_META = {
  low: {
    label: 'Thấp',
    description: 'Mức ưu tiên thông thường.',
    bubbleBorderColor: '#FFFFFF',
  },
  medium: {
    label: 'Cần chú ý',
    description: 'Vấn đề cần được theo dõi và xử lý sớm.',
    bubbleBorderColor: '#DBD468',
  },
  high: {
    label: 'Cao',
    description: 'Vấn đề có mức độ ảnh hưởng cao.',
    bubbleBorderColor: '#E16B3B',
  },
  urgent: {
    label: 'Rất khẩn cấp',
    description: 'Vấn đề cần được ưu tiên xử lý ngay.',
    bubbleBorderColor: '#B8001F',
  },
} as const satisfies Record<ReportPriority, ReportPriorityMeta>;

export const REPORT_PRIORITY_LABELS = Object.fromEntries(
  REPORT_PRIORITIES.map((priority) => [priority, REPORT_PRIORITY_META[priority].label]),
) as Record<ReportPriority, string>;
