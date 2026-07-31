import { getBubbleDiameter } from '@/utils/report-bubble';
export function ReportBubble({ count, color }: { count: number; color: string }) {
  const size = getBubbleDiameter(count);
  return <button className="bubble" style={{ width: size, height: size, background: color }} aria-label={`${count} lượt đồng quan điểm`}>{count}</button>;
}
