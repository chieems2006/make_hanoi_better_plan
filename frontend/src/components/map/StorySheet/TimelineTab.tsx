import { EmptyState } from '@/components/common/EmptyState';
import type { StoryReport } from '@/types/report.types';
import { formatDateTime } from '@/utils/date';

export function TimelineTab({ report }: { report: StoryReport }) {
    if (!report.events.length) {
        return <EmptyState title="Chưa có tiến độ" description="Các mốc xử lý công khai sẽ xuất hiện tại đây." />;
    }

    return (
        <ol className="timeline">
            {report.events.map((event) => (
                <li key={event.id}>
                    <span className="timeline-dot" aria-hidden="true" />
                    <div>
                        <strong>{event.label}</strong>
                        <p>{event.detail}</p>
                        <small>{event.actorRole} · {formatDateTime(event.occurredAt)}</small>
                    </div>
                </li>
            ))}
        </ol>
    );
}
