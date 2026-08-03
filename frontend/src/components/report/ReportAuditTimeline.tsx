import React from 'react';
import type { ReportEvent } from '@/types/report.types';
import './ReportAuditTimeline.css';

interface ReportAuditTimelineProps {
  events: ReportEvent[];
  className?: string;
}

const ROLE_LABELS: Record<string, string> = {
  CITIZEN: 'Người dân',
  ADMIN: 'Quản trị viên',
  STAFF: 'Nhân viên xử lý',
  SYSTEM: 'Hệ thống',
};

const ROLE_BADGE_CLASSES: Record<string, string> = {
  CITIZEN: 'role-badge--citizen',
  ADMIN: 'role-badge--admin',
  STAFF: 'role-badge--staff',
  SYSTEM: 'role-badge--system',
};

export const ReportAuditTimeline: React.FC<ReportAuditTimelineProps> = ({ events, className = '' }) => {
  if (!events || events.length === 0) {
    return <div className="timeline-empty">Chưa có lịch sử cập nhật nào.</div>;
  }

  const formatDate = (isoString: string) => {
    try {
      return new Intl.DateTimeFormat('vi-VN', {
        dateStyle: 'short',
        timeStyle: 'medium',
        timeZone: 'Asia/Bangkok',
      }).format(new Date(isoString));
    } catch {
      return isoString;
    }
  };

  return (
    <div className={`audit-timeline ${className}`}>
      <h4 className="audit-timeline__title">Lịch sử & Tiến trình xử lý minh bạch</h4>
      <div className="audit-timeline__list">
        {events.map((event, index) => {
          const roleLabel = ROLE_LABELS[event.actorRole] || event.actorRole;
          const roleClass = ROLE_BADGE_CLASSES[event.actorRole] || 'role-badge--default';
          const isLatest = index === events.length - 1;

          return (
            <div key={event.id || index} className={`audit-timeline__item ${isLatest ? 'is-latest' : ''}`}>
              <div className="audit-timeline__marker">
                <span className="audit-timeline__dot" />
                {index < events.length - 1 && <span className="audit-timeline__line" />}
              </div>
              <div className="audit-timeline__content">
                <div className="audit-timeline__header">
                  <span className="audit-timeline__label">{event.label}</span>
                  <span className={`role-badge ${roleClass}`}>{roleLabel}</span>
                  <time className="audit-timeline__time">{formatDate(event.occurredAt)}</time>
                </div>
                {event.detail && <p className="audit-timeline__detail">{event.detail}</p>}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
