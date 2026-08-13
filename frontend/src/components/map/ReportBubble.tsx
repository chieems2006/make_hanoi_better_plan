import L from 'leaflet';
import type { StoryReport } from '@/types/report.types';
import { getBubbleDiameter } from '@/utils/report-bubble';

function safeHexColor(value: string): string {
  return /^#[0-9A-F]{6}$/i.test(value) ? value : '#407F3E';
}

function priorityBorder(priority: StoryReport['priority']): string {
  if (priority === 'urgent') return '#B8001F';
  if (priority === 'high') return '#E16B3B';
  if (priority === 'medium') return '#DBD468';
  return '#FFFFFF';
}

export function createReportBubbleIcon(report: StoryReport, selected: boolean): L.DivIcon {
  const diameter = getBubbleDiameter(report.interestCount);
  const total = diameter + 16;
  const selectedClass = selected ? ' is-selected' : '';
  const pulseClass = report.priority === 'urgent' ? ' is-critical' : '';
  const verified = report.isVerified
    ? '<span class="leaflet-bubble-verified" aria-hidden="true">✓</span>'
    : '';

  return L.divIcon({
    className: `leaflet-report-marker category-${report.category.id}${selectedClass}`,
    html: `
      <div
        class="leaflet-bubble-core${pulseClass}"
        data-report-id="${report.id}"
        style="--bubble-diameter:${diameter}px;--bubble-core:${safeHexColor(report.category.color)};--bubble-border:${priorityBorder(report.priority)};"
      >
        <span class="leaflet-bubble-count">${Math.max(0, Math.round(report.interestCount))}</span>
        ${verified}
      </div>
    `,
    iconSize: [total, total],
    iconAnchor: [total / 2, total / 2],
    tooltipAnchor: [0, -(total / 2)],
  });
}

export function ReportBubble({ report }: { report: StoryReport }) {
  const size = getBubbleDiameter(report.interestCount);
  return (
    <span
      className="bubble-preview"
      style={{
        width: size,
        height: size,
        background: report.category.color,
        borderColor: priorityBorder(report.priority),
      }}
      aria-label={`${report.interestCount} lượt đồng quan điểm`}
    >
      {report.interestCount}
      {report.isVerified ? <i aria-label="Đã xác minh">✓</i> : null}
    </span>
  );
}