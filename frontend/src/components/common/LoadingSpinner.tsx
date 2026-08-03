import React from 'react';

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg' | string;
  color?: string;
  label?: string;
}

export function LoadingSpinner({ label = 'Đang tải…' }: LoadingSpinnerProps) {
  return <div role="status">{label}</div>;
}
