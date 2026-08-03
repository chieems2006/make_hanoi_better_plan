import React from 'react';
import './StateComponents.css';

export interface EmptyStateProps {
  icon?: React.ReactNode;
  title?: string;
  description?: string | React.ReactNode;
  actionLabel?: string;
  onAction?: () => void;
  testId?: string;
}

export function EmptyState({
  icon,
  title = 'Không tìm thấy dữ liệu',
  description = 'Hiện chưa có thông tin hoặc phản ánh nào phù hợp với bộ lọc của bạn.',
  actionLabel,
  onAction,
  testId = 'empty-state',
}: EmptyStateProps) {
  const handleActionClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    if (typeof onAction === 'function') {
      onAction();
    }
  };

  const defaultIcon = (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
      <line x1="11" y1="8" x2="11" y2="14" />
      <line x1="8" y1="11" x2="14" y2="11" />
    </svg>
  );

  return (
    <div className="hn-state-card" data-testid={testId}>
      <div className="hn-state-icon-box hn-empty-icon-box" data-testid={`${testId}-icon`}>
        {icon || defaultIcon}
      </div>

      <h3 className="hn-state-title" data-testid={`${testId}-title`}>
        {title}
      </h3>

      {description && (
        <div className="hn-state-description" data-testid={`${testId}-description`}>
          {description}
        </div>
      )}

      {actionLabel && onAction && (
        <button
          type="button"
          className="hn-state-action-btn"
          onClick={handleActionClick}
          data-testid={`${testId}-action-btn`}
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
