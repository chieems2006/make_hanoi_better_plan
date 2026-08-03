import type { ReportStatus } from '@/types/report.types';

export interface ReportStatusMeta {
  label: string;
  shortLabel: string;
  description: string;
  isTerminal: boolean;
}

export const REPORT_STATUSES = [
  'new',
  'accepted',
  'in_progress',
  'pending_confirmation',
  'completed',
  'rework',
  'rejected',
  'duplicate',
] as const satisfies readonly ReportStatus[];

/**
 * Chỉ dùng để hiển thị và lọc ở frontend.
 * Quyền chuyển trạng thái phải lấy từ allowedActions của backend.
 */
export const REPORT_STATUS_META = {
  new: {
    label: 'Mới gửi',
    shortLabel: 'Mới',
    description: 'Phản ánh mới được gửi và đang chờ tiếp nhận.',
    isTerminal: false,
  },
  accepted: {
    label: 'Đã tiếp nhận',
    shortLabel: 'Tiếp nhận',
    description: 'Phản ánh đã được xác nhận để đưa vào xử lý.',
    isTerminal: false,
  },
  in_progress: {
    label: 'Đang xử lý',
    shortLabel: 'Đang xử lý',
    description: 'Nhân viên đang thực hiện nhiệm vụ xử lý.',
    isTerminal: false,
  },
  pending_confirmation: {
    label: 'Chờ xác nhận',
    shortLabel: 'Chờ xác nhận',
    description: 'Đã có kết quả và đang chờ người báo cáo xác nhận.',
    isTerminal: false,
  },
  completed: {
    label: 'Hoàn thành',
    shortLabel: 'Hoàn thành',
    description: 'Kết quả xử lý đã được người báo cáo xác nhận.',
    isTerminal: true,
  },
  rework: {
    label: 'Xử lý lại',
    shortLabel: 'Xử lý lại',
    description: 'Người báo cáo yêu cầu tiếp tục xử lý.',
    isTerminal: false,
  },
  rejected: {
    label: 'Từ chối',
    shortLabel: 'Từ chối',
    description: 'Phản ánh không được tiếp nhận và có lý do kèm theo.',
    isTerminal: true,
  },
  duplicate: {
    label: 'Trùng phản ánh',
    shortLabel: 'Trùng',
    description: 'Phản ánh được liên kết đến một phản ánh gốc.',
    isTerminal: true,
  },
} as const satisfies Record<ReportStatus, ReportStatusMeta>;

export const REPORT_STATUS_LABELS = Object.fromEntries(
  REPORT_STATUSES.map((status) => [status, REPORT_STATUS_META[status].label]),
) as Record<ReportStatus, string>;

export const ACTIVE_REPORT_STATUSES = REPORT_STATUSES.filter(
  (status) => !REPORT_STATUS_META[status].isTerminal,
);

export const TERMINAL_REPORT_STATUSES = REPORT_STATUSES.filter(
  (status) => REPORT_STATUS_META[status].isTerminal,
);
