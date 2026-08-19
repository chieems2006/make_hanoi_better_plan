import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import type { StoryReport } from '@/types/report.types';
import { formatDateTime } from '@/utils/date';

const statusLabel: Record<StoryReport['status'], string> = {
    new: 'Mới gửi',
    accepted: 'Đã tiếp nhận',
    in_progress: 'Đang xử lý',
    pending_confirmation: 'Chờ xác nhận',
    completed: 'Hoàn thành',
    rework: 'Xử lý lại',
    rejected: 'Từ chối',
    duplicate: 'Trùng phản ánh',
};

const priorityLabel: Record<StoryReport['priority'], string> = {
    low: 'Ưu tiên thấp',
    medium: 'Cần chú ý',
    high: 'Khẩn cấp cao',
    urgent: 'Rất khẩn cấp',
};

interface OverviewTabProps {
    report: StoryReport;
    onToggleInterest: () => void;
    isInterestPending: boolean;
}

export function OverviewTab({ report, onToggleInterest, isInterestPending }: OverviewTabProps) {
    const [imageBroken, setImageBroken] = useState(false);
    const coverImage = report.images[0];

    return (
        <div className="story-overview-grid">
            <article className="story-copy">
                <div className="tag-row">
                    <span className="tag tag--category" style={{ borderColor: report.category.color, color: report.category.color, backgroundColor: `${report.category.color}18` }}>
                        <i className="tag-color" style={{ background: report.category.color }} aria-hidden="true" />
                        {report.category.name}
                    </span>
                    <span className={`tag tag--priority priority-${report.priority}`}>{priorityLabel[report.priority]}</span>
                    <span className={`tag tag--status status-${report.status}`}>{statusLabel[report.status]}</span>
                </div>
                <span className="report-code">{report.code}</span>
                <h2 id="story-sheet-title" tabIndex={-1}>{report.title}</h2>
                <p>{report.summary}</p>
                <p className="story-address">⌖ {report.address}</p>
                <div className="story-meta-grid" aria-label="Thông tin phản ánh">
                    <span><small>Phường</small><strong>{report.ward}</strong></span>
                    <span><small>Đồng quan điểm</small><strong>{report.interestCount}</strong></span>
                    <span><small>Cập nhật</small><strong>{formatDateTime(report.updatedAt)}</strong></span>
                </div>
                <div className="story-actions">
                    {report.allowedActions.includes('toggle_interest') ? (
                        <Button
                            onClick={onToggleInterest}
                            aria-pressed={report.isInterested}
                            isLoading={isInterestPending}
                        >
                            {report.isInterested ? 'Đã đồng quan điểm' : 'Tôi cũng gặp vấn đề này'} · {report.interestCount}
                        </Button>
                    ) : null}
                    {report.isVerified
                        ? <span className="verified-text">✓ Đã xác minh</span>
                        : <span className="muted-text">Chưa xác minh</span>}
                </div>
            </article>

            <figure className="story-photo">
                {coverImage && !imageBroken ? (
                    <img src={coverImage.url} alt={coverImage.alt} onError={() => setImageBroken(true)} />
                ) : (
                    <div className="story-photo-fallback" role="img" aria-label="Ảnh hiện trường không tải được">Ảnh hiện trường</div>
                )}
                <figcaption>Ảnh hiện trường · {coverImage ? formatDateTime(coverImage.createdAt) : 'Chưa có thời gian'}</figcaption>
            </figure>
        </div>
    );
}
