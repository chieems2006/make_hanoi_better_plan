import type { ReportImageStage } from '@/types/report.types';

export const REPORT_IMAGE_STAGES = ['before', 'progress', 'after', 'rework'] as const satisfies readonly ReportImageStage[];

export const REPORT_IMAGE_STAGE_LABELS = {
  before: 'Ảnh hiện trạng',
  progress: 'Ảnh tiến độ',
  after: 'Ảnh sau xử lý',
  rework: 'Ảnh yêu cầu xử lý lại',
} as const satisfies Record<ReportImageStage, string>;

export const MESSAGE_VISIBILITIES = ['public', 'internal'] as const;

export const MESSAGE_VISIBILITY_LABELS = {
  public: 'Công khai',
  internal: 'Nội bộ',
} as const satisfies Record<(typeof MESSAGE_VISIBILITIES)[number], string>;

export const LOCATION_SOURCES = ['gps', 'pin', 'address'] as const;

export const LOCATION_SOURCE_LABELS = {
  gps: 'Vị trí thiết bị',
  pin: 'Ghim thủ công',
  address: 'Tìm theo địa chỉ',
} as const satisfies Record<(typeof LOCATION_SOURCES)[number], string>;
