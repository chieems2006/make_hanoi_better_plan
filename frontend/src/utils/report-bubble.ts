import { BUBBLE_PRIORITY_BORDER_COLORS, BUBBLE_SIZE_CONFIG } from '@/constants/map.constants';
import type { ReportPriority } from '@/types/report.types';

export function getBubbleDiameter(interestCount: number): number {
  const safeCount = Math.max(0, Number.isFinite(interestCount) ? interestCount : 0);
  const calculated = BUBBLE_SIZE_CONFIG.baseDiameterPx
    + BUBBLE_SIZE_CONFIG.interestFactor * Math.sqrt(safeCount);

  return Math.min(
    BUBBLE_SIZE_CONFIG.maxDiameterPx,
    Math.max(BUBBLE_SIZE_CONFIG.minDiameterPx, calculated),
  );
}

export function getPriorityBorderColor(priority: ReportPriority): string {
  return BUBBLE_PRIORITY_BORDER_COLORS[priority];
}

export function normalizeInterestCount(value: number): number {
  return Math.max(0, Math.trunc(Number.isFinite(value) ? value : 0));
}
