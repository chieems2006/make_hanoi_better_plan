import React from 'react';
import './StateComponents.css';

export interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  color?: string;
  label?: string;
  testId?: string;
}

export function LoadingSpinner({
  size = 'md',
  color = '#407F3E',
  label = 'Đang tải dữ liệu...',
  testId = 'loading-spinner',
}: LoadingSpinnerProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="hn-loading-container"
      data-testid={testId}
    >
      <span
        className={`hn-spinner-ring size-${size}`}
        style={{
          borderColor: `${color}33`, // 20% opacity track
          borderRightColor: 'transparent',
          borderTopColor: color,
        }}
        aria-hidden="true"
      />
      {label && (
        <span className="hn-spinner-label" data-testid={`${testId}-label`}>
          {label}
        </span>
      )}
    </div>
  );
}
