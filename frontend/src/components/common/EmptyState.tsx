import React from 'react';

interface EmptyStateProps {
  title?: string;
  description?: string;
  message?: string;
  action?: React.ReactNode;
}

export function EmptyState({ title, description, message = 'Không có dữ liệu.', action }: EmptyStateProps) {
  return (
    <div className="empty-panel" style={{ textAlign: 'center', padding: '2rem' }}>
      <strong>{title || message}</strong>
      {description && <p style={{ color: '#64748b', fontSize: '0.875rem', marginTop: '0.25rem' }}>{description}</p>}
      {action && <div style={{ marginTop: '1rem' }}>{action}</div>}
    </div>
  );
}
