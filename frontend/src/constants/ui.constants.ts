export const GARDEN_PALETTE = {
  primary: '#407F3E',
  selected: '#89B449',
  attention: '#DBD468',
  softInteraction: '#E7E0C4',
  danger: '#E68A8C',
  surface: '#FFFFFF',
  surfaceMuted: '#F7F8F5',
  text: '#20262B',
  textMuted: '#5F6B63',
} as const;

export const RESPONSIVE_BREAKPOINTS = {
  mobileMaxPx: 767,
  desktopMinPx: 768,
} as const;

export const ACCESSIBILITY_CONFIG = {
  minimumTouchTargetPx: 44,
  focusRingWidthPx: 3,
} as const;

export const STORY_SHEET_LAYOUT = {
  desktopInsetPx: 16,
  mobileInsetPx: 4,
  desktopMaxHeightVh: 60,
  mobileMinOpenHeightVh: 65,
  mobileMaxOpenHeightVh: 90,
  animationDurationMs: 220,
} as const;

export const STORY_SHEET_TABS = [
  { id: 'overview', label: 'Tổng quan' },
  { id: 'timeline', label: 'Tiến độ' },
  { id: 'images', label: 'Hình ảnh' },
  { id: 'messages', label: 'Trao đổi' },
] as const;

export type StorySheetTabId = (typeof STORY_SHEET_TABS)[number]['id'];
