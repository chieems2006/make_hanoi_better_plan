import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import {
  syncedReportService,
  type CitizenNotification,
} from '@/services/synced-reports';

const formatRelativeTime = (isoString: string) => {
  try {
    const date = new Date(isoString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);

    if (diffMins < 1) return 'Vừa xong';
    if (diffMins < 60) return `${diffMins} phút trước`;
    if (diffHours < 24) return `${diffHours} giờ trước`;
    return new Intl.DateTimeFormat('vi-VN', {
      dateStyle: 'short',
      timeStyle: 'short',
    }).format(date);
  } catch {
    return 'Vừa cập nhật';
  }
};

export function NotificationCenter() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState<CitizenNotification[]>(() =>
    syncedReportService.getNotifications(user?.email || user?.fullName)
  );

  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const unsub = syncedReportService.subscribe(() => {
      setNotifications(
        syncedReportService.getNotifications(user?.email || user?.fullName)
      );
    });
    return unsub;
  }, [user]);

  // Handle outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const handleMarkAllRead = (e: React.MouseEvent) => {
    e.stopPropagation();
    syncedReportService.markAllAsRead();
  };

  const handleClickNotification = (item: CitizenNotification) => {
    syncedReportService.markAsRead(item.id);
    setIsOpen(false);
    navigate(`/reports/${item.reportId}`);
  };

  return (
    <div
      ref={containerRef}
      style={{ position: 'relative', display: 'inline-block' }}
    >
      {/* Bell Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-label={`Thông báo (${unreadCount} chưa đọc)`}
        aria-expanded={isOpen}
        style={{
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: '38px',
          height: '38px',
          borderRadius: '0.5rem',
          border: '1px solid #CBD5E1',
          background: isOpen ? '#E2E8F0' : '#FFFFFF',
          cursor: 'pointer',
          color: '#1E293B',
          fontSize: '1.15rem',
          transition: 'all 0.15s ease',
        }}
        title="Thông báo phản ánh"
      >
        <span>🔔</span>
        {unreadCount > 0 && (
          <span
            style={{
              position: 'absolute',
              top: '-4px',
              right: '-4px',
              background: '#EF4444',
              color: '#FFFFFF',
              fontSize: '0.68rem',
              fontWeight: 800,
              minWidth: '18px',
              height: '18px',
              padding: '0 4px',
              borderRadius: '9999px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: '2px solid #FFFFFF',
              boxShadow: '0 2px 4px rgba(239, 68, 68, 0.4)',
            }}
          >
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {/* Flyout Panel */}
      {isOpen && (
        <div
          role="dialog"
          aria-label="Danh sách thông báo"
          style={{
            position: 'absolute',
            top: 'calc(100% + 8px)',
            right: '0',
            width: '360px',
            maxWidth: '90vw',
            background: '#FFFFFF',
            borderRadius: '0.85rem',
            border: '1px solid #E2E8F0',
            boxShadow: '0 12px 32px rgba(15, 23, 42, 0.15)',
            zIndex: 9999,
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            animation: 'card-glide-in 0.2s ease-out',
          }}
        >
          {/* Header */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '0.85rem 1rem',
              borderBottom: '1px solid #F1F5F9',
              background: '#F8FAFC',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span style={{ fontSize: '1rem' }}>🔔</span>
              <strong style={{ fontSize: '0.9rem', color: '#0F172A' }}>
                Thông báo phản ánh
              </strong>
              {unreadCount > 0 && (
                <span
                  style={{
                    background: '#DC2626',
                    color: '#FFF',
                    fontSize: '0.68rem',
                    fontWeight: 700,
                    padding: '0.1rem 0.45rem',
                    borderRadius: '9999px',
                  }}
                >
                  {unreadCount} mới
                </span>
              )}
            </div>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={handleMarkAllRead}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: '#2563EB',
                  fontSize: '0.74rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  padding: '0.2rem 0.4rem',
                  borderRadius: '0.3rem',
                }}
              >
                Đọc tất cả
              </button>
            )}
          </div>

          {/* List */}
          <div
            style={{
              maxHeight: '380px',
              overflowY: 'auto',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            {notifications.length > 0 ? (
              notifications.map((item) => {
                const isApproved = item.type === 'approved';
                const isRejected = item.type === 'rejected';
                const isCompleted = item.type === 'completed';

                const badgeBg = isApproved
                  ? '#ECFDF5'
                  : isRejected
                  ? '#FEF2F2'
                  : isCompleted
                  ? '#EFF6FF'
                  : '#FFFBEB';
                const badgeColor = isApproved
                  ? '#059669'
                  : isRejected
                  ? '#DC2626'
                  : isCompleted
                  ? '#2563EB'
                  : '#D97706';
                const badgeIcon = isApproved
                  ? '✅'
                  : isRejected
                  ? '⚠️'
                  : isCompleted
                  ? '🎉'
                  : '🚧';

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleClickNotification(item)}
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: '0.75rem',
                      padding: '0.85rem 1rem',
                      textAlign: 'left',
                      background: item.isRead ? '#FFFFFF' : '#F0FDF4',
                      border: 'none',
                      borderBottom: '1px solid #F1F5F9',
                      cursor: 'pointer',
                      transition: 'background 0.15s ease',
                      width: '100%',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = '#F8FAFC';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = item.isRead
                        ? '#FFFFFF'
                        : '#F0FDF4';
                    }}
                  >
                    <span
                      style={{
                        background: badgeBg,
                        color: badgeColor,
                        padding: '0.35rem',
                        borderRadius: '0.45rem',
                        fontSize: '1rem',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      {badgeIcon}
                    </span>

                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '0.4rem',
                          marginBottom: '0.2rem',
                        }}
                      >
                        <strong
                          style={{
                            fontSize: '0.82rem',
                            color: '#0F172A',
                            fontWeight: item.isRead ? 600 : 800,
                            lineHeight: 1.3,
                          }}
                        >
                          {item.title}
                        </strong>
                        <span
                          style={{
                            fontSize: '0.68rem',
                            color: '#94A3B8',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {formatRelativeTime(item.createdAt)}
                        </span>
                      </div>

                      <p
                        style={{
                          fontSize: '0.77rem',
                          color: '#475569',
                          margin: 0,
                          lineHeight: 1.4,
                          display: '-webkit-box',
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: 'vertical',
                          overflow: 'hidden',
                        }}
                      >
                        {item.message}
                      </p>
                    </div>

                    {!item.isRead && (
                      <span
                        style={{
                          width: '8px',
                          height: '8px',
                          borderRadius: '9999px',
                          background: '#059669',
                          flexShrink: 0,
                          marginTop: '4px',
                        }}
                      />
                    )}
                  </button>
                );
              })
            ) : (
              <div
                style={{
                  padding: '2rem 1rem',
                  textAlign: 'center',
                  color: '#94A3B8',
                  fontSize: '0.85rem',
                }}
              >
                <div style={{ fontSize: '1.8rem', marginBottom: '0.4rem' }}>
                  📭
                </div>
                Bạn chưa có thông báo nào
              </div>
            )}
          </div>

          {/* Footer */}
          <div
            style={{
              padding: '0.6rem 1rem',
              borderTop: '1px solid #F1F5F9',
              background: '#F8FAFC',
              textAlign: 'center',
            }}
          >
            <Link
              to="/my-reports"
              onClick={() => setIsOpen(false)}
              style={{
                fontSize: '0.78rem',
                color: '#2563EB',
                fontWeight: 700,
                textDecoration: 'none',
              }}
            >
              Xem tất cả phản ánh &amp; tiến độ của tôi →
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
