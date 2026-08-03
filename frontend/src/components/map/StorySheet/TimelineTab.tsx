import { ReportAuditTimeline } from '@/components/report/ReportAuditTimeline';
import type { StoryReport } from '@/types/report.types';

export function TimelineTab({ report }: { report: StoryReport }) {
  return <ReportAuditTimeline events={report.events} />;
}
