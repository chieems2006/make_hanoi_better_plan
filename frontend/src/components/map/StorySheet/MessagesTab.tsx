import { EmptyState } from '@/components/common/EmptyState';
import type { StoryReport } from '@/types/report.types';
import { formatDateTime } from '@/utils/date';

export function MessagesTab({ report }: { report: StoryReport }) {
    const publicMessages = report.messages.filter((message) => message.visibility === 'public');

    if (!publicMessages.length) {
        return <EmptyState title="Chưa có trao đổi công khai" description="Nội dung nội bộ không được hiển thị cho khách." />;
    }

    return (
        <div className="message-list">
            {publicMessages.map((message) => (
                <article key={message.id} className="message-item">
                    <div><strong>{message.author}</strong><span>{message.authorRole}</span></div>
                    <p>{message.content}</p>
                    <small>{formatDateTime(message.createdAt)}</small>
                </article>
            ))}
            <p className="permission-note">Form gửi trao đổi chỉ bật khi backend trả allowedActions phù hợp.</p>
        </div>
    );
}
