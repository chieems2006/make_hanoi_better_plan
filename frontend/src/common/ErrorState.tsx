import React from 'react';
import './StateComponents.css';

export interface ErrorStateProps {
  title?: string;
  message?: string;
  requestId?: string;
  onRetry?: () => void;
  testId?: string;
}

export function ErrorState({
  title = 'Đã xảy ra sự cố',
  message = 'Không thể kết nối tới máy chủ hoặc tải dữ liệu. Xin vui lòng thử lại sau.',
  requestId,
  onRetry,
  testId = 'error-state',
}: ErrorStateProps) {
  const handleRetryClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    if (typeof onRetry === 'function') {
      onRetry();
    }
  };

  return (
    <div className="hn-state-card" role="alert" data-testid={testId}>
      <div className="hn-state-icon-box hn-error-icon-box" data-testid={`${testId}-icon`}>
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="10" />
          <line x1="12" y1="8" x2="12" y2="12" />
          <line x1="12" y1="16" x2="12.01" y2="16" />
        </svg>
      </div>

      <h3 className="hn-state-title" data-testid={`${testId}-title`}>
        {title}
      </h3>

      {message && (
        <div className="hn-state-description" data-testid={`${testId}-description`}>
          {message}
        </div>
      )}

      {onRetry && (
        <button
          type="button"
          className="hn-state-action-btn"
          onClick={handleRetryClick}
          data-testid={`${testId}-retry-btn`}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <polyline points="23 4 23 10 17 10" />
            <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
          </svg>
          <span>Thử lại</span>
        </button>
      )}

      {requestId && (
        <div className="hn-error-request-id" data-testid={`${testId}-request-id`}>
          <span className="hn-error-request-id-label">Mã yêu cầu:</span>
          <span>{requestId}</span>
        </div>
      )}
    </div>
  );
}
