import type { ReportStatus } from '@/types/report.types';

export const REPORT_STATUS_LABELS: Record<ReportStatus, string> = {
  new: 'Mới gửi',
  accepted: 'Đã tiếp nhận',
  in_progress: 'Đang xử lý',
  pending_confirmation: 'Chờ xác nhận',
  completed: 'Hoàn thành',
  rework: 'Xử lý lại',
  rejected: 'Từ chối',
  duplicate: 'Trùng',
};
