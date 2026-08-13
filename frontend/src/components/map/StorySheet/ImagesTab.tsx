import { useState } from 'react';
import { EmptyState } from '@/components/common/EmptyState';
import type { StoryReport } from '@/types/report.types';
import { formatDateTime } from '@/utils/date';

const stageLabel: Record<string, string> = {
    before: 'Trước xử lý',
    progress: 'Trong quá trình',
    after: 'Sau xử lý',
    rework: 'Yêu cầu xử lý lại',
};

export function ImagesTab({ report }: { report: StoryReport }) {
    const [brokenImages, setBrokenImages] = useState<Set<string>>(() => new Set());

    if (!report.images.length) {
        return <EmptyState title="Chưa có hình ảnh" description="Ảnh before, progress và after sẽ xuất hiện theo tiến độ xử lý." />;
    }

    return (
        <div className="image-gallery">
            {report.images.map((imageItem) => (
                <figure key={imageItem.id} className="gallery-image-card">
                    {brokenImages.has(imageItem.id) ? (
                        <div className="gallery-image-fallback">Không tải được ảnh</div>
                    ) : (
                        <img
                            src={imageItem.url}
                            alt={imageItem.alt}
                            loading="lazy"
                            onError={() => setBrokenImages((current) => new Set(current).add(imageItem.id))}
                        />
                    )}
                    <figcaption>
                        <strong>{stageLabel[imageItem.stage]}</strong>
                        <small>{formatDateTime(imageItem.createdAt)}</small>
                    </figcaption>
                </figure>
            ))}
        </div>
    );
}
