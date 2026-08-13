import { useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from 'react';
import { Button } from '@/components/ui/Button';
import type { StoryReport } from '@/types/report.types';
import { OverviewTab } from './OverviewTab';
import { TimelineTab } from './TimelineTab';
import { ImagesTab } from './ImagesTab';
import { MessagesTab } from './MessagesTab';

type StoryTab = 'overview' | 'progress' | 'images' | 'discussion';
const tabs: StoryTab[] = ['overview', 'progress', 'images', 'discussion'];
const tabLabel: Record<StoryTab, string> = {
    overview: 'Tổng quan',
    progress: 'Tiến độ',
    images: 'Hình ảnh',
    discussion: 'Trao đổi',
};

interface StorySheetProps {
    report: StoryReport;
    hasPrevious: boolean;
    hasNext: boolean;
    onPrevious: () => void;
    onNext: () => void;
    onClose: () => void;
    onToggleInterest: () => void;
    isInterestPending?: boolean;
}

export function StorySheet({
    report,
    hasPrevious,
    hasNext,
    onPrevious,
    onNext,
    onClose,
    onToggleInterest,
    isInterestPending = false,
}: StorySheetProps) {
    const [activeTab, setActiveTab] = useState<StoryTab>('overview');
    const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

    useEffect(() => {
        setActiveTab('overview');
        window.setTimeout(() => document.getElementById('story-sheet-title')?.focus(), 80);
    }, [report.id]);

    useEffect(() => {
        const handleEscape = (event: KeyboardEvent): void => {
            if (event.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', handleEscape);
        return () => window.removeEventListener('keydown', handleEscape);
    }, [onClose]);

    const handleTabKeyboard = (event: ReactKeyboardEvent<HTMLButtonElement>, currentIndex: number): void => {
        let nextIndex = currentIndex;
        if (event.key === 'ArrowRight') nextIndex = (currentIndex + 1) % tabs.length;
        else if (event.key === 'ArrowLeft') nextIndex = (currentIndex - 1 + tabs.length) % tabs.length;
        else if (event.key === 'Home') nextIndex = 0;
        else if (event.key === 'End') nextIndex = tabs.length - 1;
        else return;

        event.preventDefault();
        setActiveTab(tabs[nextIndex]);
        tabRefs.current[nextIndex]?.focus();
    };

    return (
        <section className="story-sheet" aria-labelledby="story-sheet-title">
            <div className="story-accent" style={{ backgroundColor: report.category.color }} aria-hidden="true" />
            <header className="story-sheet-header">
                <div className="story-tabs" role="tablist" aria-label="Nội dung phản ánh">
                    {tabs.map((tab, index) => (
                        <button
                            key={tab}
                            ref={(element: HTMLButtonElement | null) => { tabRefs.current[index] = element; }}
                            type="button"
                            role="tab"
                            aria-selected={activeTab === tab}
                            aria-controls={`story-panel-${tab}`}
                            tabIndex={activeTab === tab ? 0 : -1}
                            className={`story-tab ${activeTab === tab ? 'story-tab--active' : ''}`}
                            onClick={() => setActiveTab(tab)}
                            onKeyDown={(event: ReactKeyboardEvent<HTMLButtonElement>) => handleTabKeyboard(event, index)}
                        >
                            {tabLabel[tab]}
                        </button>
                    ))}
                </div>
                <div className="story-navigation">
                    <span className="selected-label">{report.code}</span>
                    <Button variant="neutral" size="small" disabled={!hasPrevious} onClick={onPrevious}>Trước</Button>
                    <Button variant="neutral" size="small" disabled={!hasNext} onClick={onNext}>Sau</Button>
                    <Button variant="warning" size="small" onClick={onClose} aria-label="Đóng Story Sheet">Đóng</Button>
                </div>
            </header>

            <div id={`story-panel-${activeTab}`} className="story-sheet-body" role="tabpanel" aria-label={tabLabel[activeTab]}>
                {activeTab === 'overview' ? (
                    <OverviewTab report={report} onToggleInterest={onToggleInterest} isInterestPending={isInterestPending} />
                ) : null}
                {activeTab === 'progress' ? <TimelineTab report={report} /> : null}
                {activeTab === 'images' ? <ImagesTab report={report} /> : null}
                {activeTab === 'discussion' ? <MessagesTab report={report} /> : null}
            </div>

            <footer className="story-mobile-navigation" aria-label="Điều hướng phản ánh trên mobile">
                <Button variant="neutral" size="small" disabled={!hasPrevious} onClick={onPrevious}>Trước</Button>
                <span>{!hasPrevious ? 'Đầu danh sách' : !hasNext ? 'Cuối danh sách' : 'Trong danh sách'}</span>
                <Button variant="neutral" size="small" disabled={!hasNext} onClick={onNext}>Sau</Button>
            </footer>
        </section>
    );
}
