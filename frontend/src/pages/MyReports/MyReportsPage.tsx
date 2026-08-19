import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { LogoMark } from '@/components/common/LogoMark';
import { NotificationCenter } from '@/components/common/NotificationCenter';
import { Button } from '@/components/ui/Button';
import { REPORT_STATUS_META, REPORT_STATUSES } from '@/constants/report-status';
import { ROUTES } from '@/constants/routes';
import { useAuth } from '@/hooks/useAuth';
import { isReportCodeMatch, matchesVietnameseQuery } from '@/utils/vietnamese-search';
import {
  syncedReportService,
  type CitizenNotification,
  type SyncedReport,
} from '@/services/synced-reports';
import type { ReportStatus } from '@/types/report.types';
import '../pages.css';

type MyReportsTab = 'following' | 'created' | 'notifications';

const formatDate = (value?: string) => {
  if (!value) return 'Vừa cập nhật';
  try {
    return new Intl.DateTimeFormat('vi-VN', {
      dateStyle: 'medium',
      timeStyle: 'short',
      timeZone: 'Asia/Bangkok',
    }).format(new Date(value));
  } catch {
    return value;
  }
};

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
    return 'Vừa xong';
  }
};

export function MyReportsPage() {
  const { user, logout } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const tabParam = searchParams.get('tab');
  const initialTab: MyReportsTab =
    tabParam === 'created'
      ? 'created'
      : tabParam === 'notifications'
      ? 'notifications'
      : 'following';

  const [tab, setTab] = useState<MyReportsTab>(initialTab);
  const [status, setStatus] = useState<ReportStatus | 'all'>('all');
  const [query, setQuery] = useState('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [allReports, setAllReports] = useState<SyncedReport[]>(() =>
    syncedReportService.getReports()
  );
  const [notifications, setNotifications] = useState<CitizenNotification[]>(() =>
    syncedReportService.getNotifications(user?.email || user?.fullName)
  );

  useEffect(() => {
    const unsub = syncedReportService.subscribe(() => {
      setAllReports(syncedReportService.getReports());
      setNotifications(
        syncedReportService.getNotifications(user?.email || user?.fullName)
      );
    });
    return unsub;
  }, [user]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleTabChange = (newTab: MyReportsTab) => {
    setTab(newTab);
    setSearchParams({ tab: newTab });
  };

  // Followed IDs from service scoped to current user
  const followedIds = useMemo(
    () => syncedReportService.getFollowedReportIds(user?.email, user?.role),
    [allReports, user?.email, user?.role]
  );

  // Reports followed by citizen
  const followingReports = useMemo(() => {
    return allReports.filter((r) => followedIds.includes(r.id));
  }, [allReports, followedIds]);

  // Reports created by citizen
  const createdReports = useMemo(() => {
    return syncedReportService.getUserCreatedReports(
      user?.email || user?.fullName
    );
  }, [allReports, user]);

  const currentList = tab === 'created' ? createdReports : followingReports;

  // Counts
  const unreadNotifs = useMemo(
    () => notifications.filter((n) => !n.isRead).length,
    [notifications]
  );

  const inProgressCount = useMemo(() => {
    return currentList.filter((r) => r.status === 'in_progress').length;
  }, [currentList]);

  const resolvedCount = useMemo(() => {
    return currentList.filter((r) => r.status === 'completed').length;
  }, [currentList]);

  const filtered = useMemo(() => {
    return currentList.filter((report) => {
      const matchStatus = status === 'all' || report.status === status;
      const matchQuery =
        !query.trim() ||
        isReportCodeMatch(report.code, query) ||
        matchesVietnameseQuery(report.title, query) ||
        matchesVietnameseQuery(report.address, query) ||
        matchesVietnameseQuery(report.ward, query) ||
        matchesVietnameseQuery(report.district, query) ||
        matchesVietnameseQuery(report.category, query);

      return matchStatus && matchQuery;
    });
  }, [currentList, query, status]);

  const handleToggleFollow = (reportId: string, title: string) => {
    const res = syncedReportService.toggleInterest(
      reportId,
      user?.fullName || 'Người dân Hà Nội'
    );
    if (res) {
      if (res.isInterested) {
        showToast(
          `❤️ Đã theo dõi & đồng quan điểm với "${title.slice(0, 32)}..."`
        );
      } else {
        showToast(`🔕 Đã bỏ theo dõi phản ánh "${title.slice(0, 32)}..."`);
      }
    }
  };

  const handleMarkAllNotificationsRead = () => {
    syncedReportService.markAllAsRead();
    showToast('✓ Đã đánh dấu tất cả thông báo là đã đọc.');
  };

  return (
    <main
      className="portal-page portal-page--soft"
      style={{
        minHeight: '100dvh',
        background: 'var(--color-surface-muted, #f6f8f5)',
      }}
    >
      {/* Toast alert */}
      {toastMessage && (
        <div
          style={{
            position: 'fixed',
            bottom: '24px',
            right: '24px',
            zIndex: 9999,
            background: '#1E3A2B',
            color: '#ECFDF5',
            padding: '0.75rem 1.25rem',
            borderRadius: '0.6rem',
            boxShadow: '0 8px 24px rgba(0,0,0,0.25)',
            border: '1px solid #89B449',
            fontSize: '0.88rem',
            fontWeight: 700,
            animation: 'card-glide-in 0.25s ease-out',
          }}
          role="status"
        >
          {toastMessage}
        </div>
      )}

      {/* Header */}
      <header className="portal-header">
        <Link className="portal-brand" to={ROUTES.HOME} title="Về trang chủ bản đồ">
          <LogoMark />
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              lineHeight: 1.15,
            }}
          >
            <strong
              style={{
                color: '#0f172a',
                fontSize: '1.05rem',
                fontWeight: 800,
              }}
            >
              HANOI GUARD
            </strong>
            <small
              style={{
                color: '#059669',
                fontSize: '0.68rem',
                fontWeight: 700,
              }}
            >
              Make Ha Noi Better
            </small>
          </div>
        </Link>
        <div style={{ textAlign: 'center' }}>
          <p
            className="eyebrow"
            style={{
              color: '#059669',
              fontWeight: 800,
              margin: 0,
              fontSize: '0.78rem',
              textTransform: 'uppercase',
              letterSpacing: '0.04em',
            }}
          >
            CỔNG DỊCH VỤ CÔNG DÂN
          </p>
          <h1
            style={{
              fontSize: '1.35rem',
              fontWeight: 850,
              color: '#0f172a',
              margin: '0.15rem 0 0 0',
            }}
          >
            Phản ánh &amp; Vấn đề tôi quan tâm
          </h1>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <NotificationCenter />
          <Link
            className="button-link secondary"
            to={ROUTES.INTRO}
            style={{ fontSize: '0.82rem' }}
            title="Trang Giới Thiệu — Khám phá nền tảng Hanoi Guard & 3 vai trò"
          >
            🌿 Giới thiệu
          </Link>
          <Link
            className="button-link secondary"
            to={ROUTES.HOME}
            style={{ fontSize: '0.82rem' }}
          >
            🌐 Bản đồ sự cố
          </Link>
          <Link
            className="button-link primary"
            to={ROUTES.CREATE_REPORT}
            style={{ fontSize: '0.82rem' }}
          >
            ＋ Tạo phản ánh mới
          </Link>
          {user ? (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.4rem',
                background: '#334155',
                padding: '0.25rem 0.6rem',
                borderRadius: '0.4rem',
                border: '1px solid #475569',
              }}
            >
              <span
                style={{
                  fontSize: '0.78rem',
                  fontWeight: 600,
                  color: '#F1F5F9',
                }}
              >
                👤 {user.fullName}
              </span>
              <button
                type="button"
                onClick={logout}
                style={{
                  padding: '0.2rem 0.5rem',
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  borderRadius: '0.3rem',
                  border: '1px solid #EF4444',
                  background: '#7F1D1D',
                  color: '#FEE2E2',
                  cursor: 'pointer',
                }}
                title="Đăng xuất"
              >
                🚪 Đăng xuất
              </button>
            </div>
          ) : (
            <Link
              className="button-link secondary"
              to={`${ROUTES.LOGIN}?returnUrl=${encodeURIComponent(
                ROUTES.MY_REPORTS
              )}`}
              style={{ fontSize: '0.82rem' }}
            >
              Đăng nhập
            </Link>
          )}
        </div>
      </header>

      {/* Main Content Area */}
      <section className="citizen-portal-container">
        {/* Balanced 4-Stat Overview */}
        <div className="citizen-stat-grid" aria-label="Thống kê tổng quan cá nhân">
          <article className="citizen-stat-card citizen-stat-card--following">
            <span className="stat-label">
              <span>⭐</span> Đang theo dõi
            </span>
            <strong className="stat-value">{followingReports.length}</strong>
            <small className="stat-desc">Sự cố bạn đã bày tỏ đồng quan điểm</small>
          </article>

          <article className="citizen-stat-card">
            <span className="stat-label">
              <span>📋</span> Báo cáo đã gửi
            </span>
            <strong className="stat-value">{createdReports.length}</strong>
            <small className="stat-desc">Phản ánh do bạn trực tiếp khởi tạo</small>
          </article>

          <article className="citizen-stat-card citizen-stat-card--progress">
            <span className="stat-label">
              <span>🚧</span> Đang xử lý
            </span>
            <strong className="stat-value">{inProgressCount}</strong>
            <small className="stat-desc">Cán bộ hiện trường đang thi công</small>
          </article>

          <article className="citizen-stat-card citizen-stat-card--resolved">
            <span className="stat-label">
              <span>✅</span> Đã nghiệm thu
            </span>
            <strong className="stat-value">{resolvedCount}</strong>
            <small className="stat-desc">Sự cố đã được khắc phục hoàn tất</small>
          </article>
        </div>

        {/* Tab Switcher & Filter Row */}
        <div className="citizen-filter-row">
          {/* Symmetrical Tabs */}
          <nav className="citizen-nav-tabs" role="tablist" aria-label="Nhóm phản ánh">
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'following'}
              className={`citizen-tab-btn ${tab === 'following' ? 'is-active' : ''}`}
              onClick={() => handleTabChange('following')}
            >
              <span>⭐ Đang quan tâm &amp; Theo dõi</span>
              <span className="tab-count-badge">{followingReports.length}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'created'}
              className={`citizen-tab-btn ${tab === 'created' ? 'is-active' : ''}`}
              onClick={() => handleTabChange('created')}
            >
              <span>📋 Phản ánh tôi đã tạo</span>
              <span className="tab-count-badge">{createdReports.length}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'notifications'}
              className={`citizen-tab-btn ${tab === 'notifications' ? 'is-active' : ''}`}
              onClick={() => handleTabChange('notifications')}
            >
              <span>🔔 Thông báo &amp; Duyệt bài</span>
              {unreadNotifs > 0 ? (
                <span
                  className="tab-count-badge"
                  style={{ background: '#DC2626', color: '#FFF' }}
                >
                  {unreadNotifs} mới
                </span>
              ) : (
                <span className="tab-count-badge">{notifications.length}</span>
              )}
            </button>
          </nav>

          {/* Search & Filters */}
          {tab !== 'notifications' && (
            <div className="citizen-filter-controls">
              <div className="citizen-search-box">
                <span className="citizen-search-icon" aria-hidden="true">
                  🔍
                </span>
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Tìm mã HN-2026, tên đường, phường..."
                  aria-label="Tìm kiếm phản ánh"
                />
              </div>

              <select
                value={status}
                onChange={(e) =>
                  setStatus(e.target.value as ReportStatus | 'all')
                }
                className="citizen-select-pill"
                aria-label="Lọc theo trạng thái xử lý"
              >
                <option value="all">Tất cả trạng thái ({currentList.length})</option>
                {REPORT_STATUSES.map((item) => (
                  <option key={item} value={item}>
                    {REPORT_STATUS_META[item]?.label || item}
                  </option>
                ))}
              </select>

              {(status !== 'all' || query) && (
                <Button
                  variant="ghost"
                  size="small"
                  onClick={() => {
                    setStatus('all');
                    setQuery('');
                  }}
                  style={{ color: '#DC2626', fontWeight: 700 }}
                >
                  ✕ Xóa lọc
                </Button>
              )}
            </div>
          )}
        </div>

        {/* Explain Callout for Citizen Following */}
        {tab === 'following' && (
          <div
            style={{
              background: '#EFF6FF',
              border: '1px solid #BFDBFE',
              borderRadius: '0.85rem',
              padding: '0.9rem 1.25rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '0.75rem',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
              }}
            >
              <span style={{ fontSize: '1.3rem' }}>💡</span>
              <div
                style={{
                  fontSize: '0.86rem',
                  color: '#1E40AF',
                  lineHeight: 1.45,
                }}
              >
                <strong>Theo dõi &amp; Đồng quan điểm:</strong> Bạn nhận được cập
                nhật ảnh nghiệm thu và thông báo phê duyệt thời gian thực từ Ban
                Đô thị mà không cần tạo phản ánh trùng lặp.
              </div>
            </div>
            <Link
              to={ROUTES.HOME}
              style={{
                background: '#2563EB',
                color: '#FFFFFF',
                padding: '0.4rem 0.95rem',
                borderRadius: '9999px',
                fontSize: '0.8rem',
                fontWeight: 700,
                textDecoration: 'none',
                whiteSpace: 'nowrap',
                transition: 'background 0.15s ease',
              }}
            >
              🔍 Khám phá thêm trên bản đồ
            </Link>
          </div>
        )}

        {/* Explain Callout for Created Tab */}
        {tab === 'created' && (
          <div
            style={{
              background: '#F0FDF4',
              border: '1px solid #BBF7D0',
              borderRadius: '0.85rem',
              padding: '0.9rem 1.25rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '0.75rem',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
              }}
            >
              <span style={{ fontSize: '1.3rem' }}>🛡️</span>
              <div
                style={{
                  fontSize: '0.86rem',
                  color: '#166534',
                  lineHeight: 1.45,
                }}
              >
                <strong>Quy trình phê duyệt bản đồ:</strong> Phản ánh mới gửi sẽ ở
                trạng thái <em>"Chờ duyệt"</em>. Sau khi Quản trị viên tiếp nhận và
                phê duyệt, phản ánh sẽ chính thức xuất hiện trên bản đồ công khai
                Hà Nội. Bạn sẽ nhận được thông báo tức thì khi được duyệt hoặc bị từ chối.
              </div>
            </div>
            <Link
              to={ROUTES.CREATE_REPORT}
              style={{
                background: '#166534',
                color: '#FFFFFF',
                padding: '0.4rem 0.95rem',
                borderRadius: '9999px',
                fontSize: '0.8rem',
                fontWeight: 700,
                textDecoration: 'none',
                whiteSpace: 'nowrap',
              }}
            >
              ＋ Tạo phản ánh mới
            </Link>
          </div>
        )}

        {/* Dedicated Notifications View */}
        {tab === 'notifications' && (
          <div
            style={{
              background: '#FFFFFF',
              borderRadius: '1rem',
              border: '1px solid #E2E8F0',
              padding: '1.5rem',
              boxShadow: '0 4px 16px rgba(0, 0, 0, 0.03)',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '1.2rem',
                paddingBottom: '0.8rem',
                borderBottom: '1px solid #F1F5F9',
              }}
            >
              <div>
                <h2
                  style={{
                    fontSize: '1.15rem',
                    fontWeight: 800,
                    color: '#0F172A',
                    margin: 0,
                  }}
                >
                  🔔 Lịch sử thông báo &amp; Phê duyệt phản ánh
                </h2>
                <p
                  style={{
                    fontSize: '0.84rem',
                    color: '#64748B',
                    margin: '0.2rem 0 0 0',
                  }}
                >
                  Thông báo kết quả duyệt bài, phân công cán bộ và nghiệm thu hiện
                  trường.
                </p>
              </div>

              {unreadNotifs > 0 && (
                <Button
                  variant="secondary"
                  size="small"
                  onClick={handleMarkAllNotificationsRead}
                >
                  ✓ Đánh dấu tất cả đã đọc
                </Button>
              )}
            </div>

            {notifications.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {notifications.map((item) => {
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
                    <article
                      key={item.id}
                      style={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: '1rem',
                        padding: '1.1rem 1.25rem',
                        borderRadius: '0.75rem',
                        background: item.isRead ? '#F8FAFC' : '#F0FDF4',
                        border: item.isRead
                          ? '1px solid #E2E8F0'
                          : '1px solid #86EFAC',
                        transition: 'all 0.15s ease',
                      }}
                    >
                      <span
                        style={{
                          background: badgeBg,
                          color: badgeColor,
                          padding: '0.5rem',
                          borderRadius: '0.6rem',
                          fontSize: '1.25rem',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                        }}
                      >
                        {badgeIcon}
                      </span>

                      <div style={{ flex: 1 }}>
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: '0.6rem',
                            marginBottom: '0.35rem',
                          }}
                        >
                          <strong
                            style={{
                              fontSize: '0.95rem',
                              color: '#0F172A',
                              fontWeight: 800,
                            }}
                          >
                            {item.title}
                          </strong>
                          <span
                            style={{
                              fontSize: '0.75rem',
                              color: '#94A3B8',
                              whiteSpace: 'nowrap',
                            }}
                          >
                            {formatRelativeTime(item.createdAt)}
                          </span>
                        </div>

                        <p
                          style={{
                            fontSize: '0.86rem',
                            color: '#334155',
                            margin: '0 0 0.75rem 0',
                            lineHeight: 1.5,
                          }}
                        >
                          {item.message}
                        </p>

                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.6rem',
                          }}
                        >
                          <Link
                            to={`/reports/${item.reportId}`}
                            onClick={() => syncedReportService.markAsRead(item.id)}
                            style={{
                              fontSize: '0.8rem',
                              color: '#2563EB',
                              fontWeight: 700,
                              textDecoration: 'none',
                              background: '#EFF6FF',
                              padding: '0.3rem 0.7rem',
                              borderRadius: '0.4rem',
                              border: '1px solid #BFDBFE',
                            }}
                          >
                            Xem chi tiết phản ánh →
                          </Link>

                          {!item.isRead && (
                            <button
                              type="button"
                              onClick={() =>
                                syncedReportService.markAsRead(item.id)
                              }
                              style={{
                                fontSize: '0.76rem',
                                color: '#64748B',
                                background: 'transparent',
                                border: 'none',
                                cursor: 'pointer',
                              }}
                            >
                              Đánh dấu đã đọc
                            </button>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              <div
                style={{
                  padding: '3rem 1rem',
                  textAlign: 'center',
                  color: '#94A3B8',
                }}
              >
                <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>
                  📭
                </div>
                <strong>Chưa có thông báo nào</strong>
                <p style={{ fontSize: '0.86rem', margin: '0.3rem 0 0 0' }}>
                  Khi bạn gửi phản ánh hoặc có cập nhật duyệt bài, thông báo sẽ
                  xuất hiện ở đây.
                </p>
              </div>
            )}
          </div>
        )}

        {/* Cards Section - Synchronized with spacious-report-grid */}
        {tab !== 'notifications' && (
          filtered.length ? (
            <div className="spacious-report-grid">
              {filtered.map((report) => {
                const isFollowed =
                  followedIds.includes(report.id) || report.isInterested;
                const latestNote =
                  report.fieldNotes && report.fieldNotes.length > 0
                    ? report.fieldNotes[report.fieldNotes.length - 1]
                    : null;

                const isPendingApproval = report.status === 'new';
                const isRejected = report.status === 'rejected';
                const isPublicOnMap = !isPendingApproval && !isRejected;

                return (
                  <article key={report.id} className="spacious-report-card">
                    <div className="spacious-card-body">
                      {/* Media Thumbnail */}
                      <div className="spacious-card-media">
                        <img src={report.image} alt={report.title} />
                        <span className="spacious-code-badge">{report.code}</span>
                      </div>

                      {/* Content Details */}
                      <div className="spacious-card-content">
                        {/* Tag Rail */}
                        <div className="spacious-card-tags">
                          <span
                            className="spacious-tag"
                            style={{
                              backgroundColor: `${
                                report.categoryColor || '#357CA5'
                              }18`,
                              color: report.categoryColor || '#357CA5',
                              borderColor: `${
                                report.categoryColor || '#357CA5'
                              }40`,
                            }}
                          >
                            {report.category}
                          </span>

                          <span className="spacious-tag spacious-tag--gray">
                            📍 Phường {report.ward} · {report.district}
                          </span>

                          <span
                            className={`spacious-tag spacious-tag--status-${report.status}`}
                          >
                            {REPORT_STATUS_META[report.status]?.label ||
                              report.status}
                          </span>

                          {/* Approval / Map visibility Tag */}
                          {isPendingApproval ? (
                            <span
                              className="spacious-tag"
                              style={{
                                background: '#FEF3C7',
                                color: '#92400E',
                                borderColor: '#FCD34D',
                                fontWeight: 700,
                              }}
                            >
                              ⏳ Chờ duyệt lên bản đồ
                            </span>
                          ) : isRejected ? (
                            <span
                              className="spacious-tag"
                              style={{
                                background: '#FEE2E2',
                                color: '#991B1B',
                                borderColor: '#FCA5A5',
                                fontWeight: 700,
                              }}
                            >
                              ✕ Bị từ chối
                            </span>
                          ) : (
                            <span
                              className="spacious-tag"
                              style={{
                                background: '#ECFDF5',
                                color: '#047857',
                                borderColor: '#A7F3D0',
                                fontWeight: 700,
                              }}
                            >
                              🌐 Đã công khai trên bản đồ
                            </span>
                          )}

                          {report.priority === 'urgent' && (
                            <span className="spacious-tag spacious-tag--urgent">
                              🔥 Rất khẩn cấp
                            </span>
                          )}

                          {report.afterImage && (
                            <span
                              className="spacious-tag"
                              style={{
                                background: '#ECFDF5',
                                color: '#059669',
                                borderColor: '#A7F3D0',
                              }}
                            >
                              ✓ Đã có ảnh nghiệm thu
                            </span>
                          )}
                        </div>

                        {/* Title */}
                        <h2 className="spacious-card-title">
                          <Link
                            to={`/reports/${report.id}`}
                            style={{
                              color: 'inherit',
                              textDecoration: 'none',
                            }}
                          >
                            {report.title}
                          </Link>
                        </h2>

                        {/* Summary */}
                        <p className="spacious-card-summary">
                          {report.description}
                        </p>

                        {/* Address */}
                        <div className="spacious-card-address">
                          <span>
                            📌 <strong>{report.address}</strong>
                          </span>
                        </div>

                        {/* Status Notice / Progress bar */}
                        {isPendingApproval ? (
                          <div
                            style={{
                              background: '#FFFBEB',
                              border: '1px solid #FDE68A',
                              borderRadius: '0.5rem',
                              padding: '0.45rem 0.75rem',
                              color: '#92400E',
                              fontSize: '0.8rem',
                              marginTop: '0.4rem',
                            }}
                          >
                            <strong>⏳ Đang chờ thẩm định:</strong> Quản trị viên
                            đang kiểm duyệt thông tin hiện trường. Ngay khi được
                            duyệt, phản ánh sẽ được ghim lên bản đồ công khai và bạn
                            sẽ nhận được thông báo.
                          </div>
                        ) : isRejected ? (
                          <div
                            style={{
                              background: '#FEF2F2',
                              border: '1px solid #FECACA',
                              borderRadius: '0.5rem',
                              padding: '0.45rem 0.75rem',
                              color: '#991B1B',
                              fontSize: '0.8rem',
                              marginTop: '0.4rem',
                            }}
                          >
                            <strong>⚠️ Lý do từ chối:</strong>{' '}
                            {report.rejectionReason ||
                              'Không đủ cơ sở xác thực tại hiện trường hoặc phản ánh trùng lặp.'}
                          </div>
                        ) : (
                          <div
                            className="citizen-card-progress"
                            style={{ marginTop: '0.4rem' }}
                          >
                            <div className="citizen-progress-meta">
                              <span
                                style={{
                                  color: '#64748B',
                                  fontWeight: 600,
                                }}
                              >
                                {report.assignedStaff
                                  ? `👷 Phụ trách: ${report.assignedStaff}`
                                  : `🏛️ Đơn vị: ${
                                      report.assignedDept ||
                                      'Đơn vị Quản lý Đô thị'
                                    }`}
                              </span>
                              <strong
                                style={{
                                  color:
                                    report.progress === 100
                                      ? '#059669'
                                      : '#0284C7',
                                }}
                              >
                                Tiến độ: {report.progress}%
                              </strong>
                            </div>
                            <div className="citizen-progress-track">
                              <div
                                className="citizen-progress-fill"
                                style={{
                                  width: `${report.progress}%`,
                                  background:
                                    report.progress === 100
                                      ? '#059669'
                                      : '#0284C7',
                                }}
                              />
                            </div>
                          </div>
                        )}

                        {/* Latest Field Note Preview */}
                        {latestNote && !isPendingApproval && !isRejected && (
                          <div
                            style={{
                              fontSize: '0.78rem',
                              background: '#FFFBEB',
                              border: '1px solid #FDE68A',
                              borderRadius: '0.45rem',
                              padding: '0.4rem 0.65rem',
                              color: '#92400E',
                              marginTop: '0.35rem',
                            }}
                          >
                            <strong>🔔 Cập nhật hiện trường: </strong>{' '}
                            {latestNote.text}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Card Footer */}
                    <div className="spacious-card-footer">
                      <div className="spacious-footer-info">
                        <span className="spacious-interest-badge">
                          🔥 <strong>{report.interestCount}</strong> người đồng quan
                          điểm
                        </span>
                        <span className="spacious-time-text">
                          🕒 Cập nhật: {formatDate(report.updatedAt)}
                        </span>
                      </div>

                      <div className="spacious-card-actions">
                        {/* Follow Button */}
                        <button
                          type="button"
                          onClick={() =>
                            handleToggleFollow(report.id, report.title)
                          }
                          className={`citizen-follow-toggle-btn ${
                            isFollowed ? 'is-following' : ''
                          }`}
                          title={
                            isFollowed
                              ? 'Bấm để hủy theo dõi'
                              : 'Bấm để theo dõi tiến độ'
                          }
                        >
                          <span>{isFollowed ? '❤️' : '🤍'}</span>
                          <span>
                            {isFollowed ? 'Đang theo dõi' : 'Quan tâm'}
                          </span>
                        </button>

                        {isPublicOnMap && (
                          <Link
                            className="button-link secondary"
                            to={`${ROUTES.HOME}?reportId=${report.id}`}
                            style={{
                              fontSize: '0.82rem',
                              padding: '0.35rem 0.85rem',
                            }}
                          >
                            📍 Bản đồ
                          </Link>
                        )}

                        <Link
                          className="button-link primary"
                          to={`/reports/${report.id}`}
                          style={{
                            fontSize: '0.82rem',
                            padding: '0.35rem 0.95rem',
                          }}
                        >
                          Chi tiết →
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div
              style={{
                padding: '3.5rem 2rem',
                textAlign: 'center',
                background: '#FFFFFF',
                borderRadius: '1.15rem',
                border: '1px solid #E2E8F0',
                boxShadow: '0 4px 16px rgba(0, 0, 0, 0.03)',
                maxWidth: '680px',
                margin: '1rem auto',
              }}
            >
              <div style={{ fontSize: '2.8rem', marginBottom: '0.6rem' }}>
                {tab === 'following' ? '⭐' : '📋'}
              </div>
              <strong
                style={{
                  fontSize: '1.2rem',
                  color: '#0F172A',
                  display: 'block',
                  marginBottom: '0.45rem',
                  fontWeight: 850,
                }}
              >
                {tab === 'following'
                  ? 'Bạn chưa bày tỏ quan tâm / theo dõi phản ánh nào'
                  : 'Chưa có phản ánh nào do bạn tạo'}
              </strong>
              <p
                style={{
                  color: '#64748B',
                  fontSize: '0.9rem',
                  lineHeight: 1.6,
                  maxWidth: '460px',
                  margin: '0 auto 1.5rem auto',
                }}
              >
                {tab === 'following'
                  ? 'Khám phá bản đồ đô thị Hà Nội và bấm nút "Tôi cũng gặp vấn đề này" để đồng hành cùng cộng đồng và nhận thông báo tiến độ xử lý.'
                  : 'Bạn có thể gửi phản ánh mới kèm định vị vị trí và hình ảnh hiện trường để Ban Đô thị tiếp nhận xử lý.'}
              </p>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'center',
                  gap: '0.75rem',
                  flexWrap: 'wrap',
                }}
              >
                <Link className="button-link primary" to={ROUTES.HOME}>
                  🌐 Khám phá bản đồ phản ánh
                </Link>
                <Link
                  className="button-link secondary"
                  to={ROUTES.CREATE_REPORT}
                >
                  ＋ Tạo phản ánh mới
                </Link>
              </div>
            </div>
          )
        )}
      </section>
    </main>
  );
}
