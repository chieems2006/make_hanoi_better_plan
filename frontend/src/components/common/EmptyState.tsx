import React from 'react';

export interface EmptyStateProps {
  icon?: React.ReactNode;
  title?: string;
  description?: string | React.ReactNode;
  message?: string;
  actionLabel?: string;
  action?: React.ReactNode;
  onAction?: () => void;
  testId?: string;
}

export function EmptyState({
  icon,
  title,
  description,
  message,
  actionLabel,
  action,
  onAction,
  testId = 'empty-state',
}: EmptyStateProps) {
  const displayTitle = title ?? message ?? 'Không có dữ liệu.';
  return (
    <div className="hn-state-card" data-testid={testId}>
      {icon && <div className="hn-state-icon-box">{icon}</div>}
      <h3 className="hn-state-title">{displayTitle}</h3>
      {description && <div className="hn-state-description">{description}</div>}
      {action}
      {actionLabel && onAction && (
        <button type="button" className="hn-state-action-btn" onClick={onAction}>
          {actionLabel}
        </button>
      )}
    </div>
  );
}
