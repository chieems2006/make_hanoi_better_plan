import type { ReportPriority } from '@/types/report.types';

export const HANOI_DEFAULT_VIEW = {
  center: {
    lat: 21.0285,
    lng: 105.8048,
  },
  zoom: 13,
  minZoom: 10,
  maxZoom: 20,
} as const;

export const MAP_REQUEST_CONFIG = {
  debounceMs: 320,
  normalTimeoutMs: 15_000,
  maxRawBubbles: 1_000,
} as const;

export const BUBBLE_SIZE_CONFIG = {
  minDiameterPx: 28,
  baseDiameterPx: 28,
  interestFactor: 4,
  maxDiameterPx: 64,
} as const;

export const BUBBLE_PRIORITY_BORDER_COLORS = {
  low: '#FFFFFF',
  medium: '#DBD468',
  high: '#E16B3B',
  urgent: '#B8001F',
} as const satisfies Record<ReportPriority, string>;

export const BUBBLE_STYLE = {
  verifiedColor: '#407F3E',
  selectedOutlineColor: '#89B449',
  textColor: '#FFFFFF',
  shadow: '0 4px 14px rgb(32 38 43 / 28%)',
} as const;

export const CLUSTER_STYLE = {
  backgroundColor: '#20262B',
  textColor: '#FFFFFF',
  minDiameterPx: 40,
  borderWidthPx: 3,
} as const;

export const MAP_FILTER_DEFAULTS = {
  categoryId: null,
  status: null,
  wardId: null,
  priority: null,
  query: '',
} as const;
