import { useMemo, useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { LogoMark } from '@/components/common/LogoMark';
import { Button } from '@/components/ui/Button';
import { REPORT_PRIORITY_META } from '@/constants/report-priority';
import { REPORT_STATUS_META } from '@/constants/report-status';
import { ROUTES } from '@/constants/routes';
import { useAuth } from '@/hooks/useAuth';
import { isReportCodeMatch, matchesVietnameseQuery } from '@/utils/vietnamese-search';
import { syncedReportService, type SyncedReport } from '@/services/synced-reports';
import type { ReportPriority, ReportStatus } from '@/types/report.types';
import '../pages.css';

const sampleEvidencePhotos = [
  { url: 'https://images.unsplash.com/photo-1590486803833-1c5dc8ddd4c8?auto=format&fit=crop&w=800&q=80', label: 'Ảnh thi công hoàn thiện mặt đường' },
  { url: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=800&q=80', label: 'Ảnh thi công sửa chữa' },
  { url: 'https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?auto=format&fit=crop&w=800&q=80', label: 'Ảnh mặt bằng hoàn thành' },
  { url: 'https://images.unsplash.com/photo-1509114397022-ed747cca3f65?auto=format&fit=crop&w=800&q=80', label: 'Ảnh kiểm tra thoát nước' },
];

const formatDate = (value?: string) => {
  if (!value) return 'Đang cập nhật';
  try {
    return new Intl.DateTimeFormat('vi-VN', { dateStyle: 'short', timeStyle: 'short', timeZone: 'Asia/Bangkok' }).format(new Date(value));
  } catch {
    return value;
  }
};

export function StaffTasksPage() {
  const { user, logout } = useAuth();
  const [tasks, setTasks] = useState<SyncedReport[]>(() => syncedReportService.getReports());
  const [selectedId, setSelectedId] = useState<string>(() => tasks[0]?.id ?? '');

  // Subscribe to live synchronized updates from Admin and Citizens
  useEffect(() => {
    const unsubscribe = syncedReportService.subscribe(() => {
      const updated = syncedReportService.getReports();
      setTasks(updated);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!selectedId && tasks.length > 0) {
      setSelectedId(tasks[0].id);
    }
  }, [tasks, selectedId]);

  // Tab & Filters
  const [activeTab, setActiveTab] = useState<'details' | 'field_log' | 'evidence' | 'support'>('details');
  const [statusFilter, setStatusFilter] = useState<'all' | ReportStatus>('all');
  const [priorityFilter, setPriorityFilter] = useState<'all' | ReportPriority>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Interactive Action inputs
  const [noteText, setNoteText] = useState('');
  const [selectedEvidencePhoto, setSelectedEvidencePhoto] = useState(sampleEvidencePhotos[0].url);
  const [customPhotoUrl, setCustomPhotoUrl] = useState('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isGpsLoading, setIsGpsLoading] = useState(false);
  const [showCallModal, setShowCallModal] = useState(false);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const selected = tasks.find((task) => task.id === selectedId) ?? tasks[0] ?? null;

  const staffOperationalTasks = useMemo(() => {
    // Show tasks assigned to staff or in operational workflow (accepted, in_progress, rework, pending_confirmation, completed)
    return tasks.filter((t) => t.status !== 'rejected');
  }, [tasks]);

  const filteredTasks = useMemo(() => {
    return staffOperationalTasks.filter((task) => {
      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'in_progress'
          ? task.status === 'in_progress'
          : statusFilter === 'accepted'
          ? task.status === 'accepted' || task.status === 'new'
          : task.status === statusFilter);

      const matchesPriority = priorityFilter === 'all' || task.priority === priorityFilter;
      const matchesQuery =
        !searchQuery.trim() ||
        isReportCodeMatch(task.code, searchQuery) ||
        matchesVietnameseQuery(task.title, searchQuery) ||
        matchesVietnameseQuery(task.address, searchQuery) ||
        matchesVietnameseQuery(task.ward, searchQuery) ||
        matchesVietnameseQuery(task.district, searchQuery) ||
        matchesVietnameseQuery(task.citizenName, searchQuery);

      return matchesStatus && matchesPriority && matchesQuery;
    });
  }, [priorityFilter, searchQuery, staffOperationalTasks, statusFilter]);

  // Actions
  const handleStartTask = () => {
    if (!selected) return;
    const staffName = user?.fullName ?? selected.assignedStaff ?? 'Cán bộ Hiện trường';
    syncedReportService.addStaffNote(
      selected.id,
      staffName,
      '🚀 Đã tiếp nhận nhiệm vụ & bắt đầu xuất phát di chuyển đến hiện trường.',
      Math.max(selected.progress ?? 0, 25)
    );
    showToast(`✓ Đã bắt đầu thực hiện nhiệm vụ ${selected.code}.`);
  };

  const handleGpsCheckIn = () => {
    if (!selected) return;
    setIsGpsLoading(true);

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setIsGpsLoading(false);
          const staffName = user?.fullName ?? selected.assignedStaff ?? 'Cán bộ Hiện trường';
          syncedReportService.checkInStaff(selected.id, staffName, {
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
          });
          showToast(`📍 Định vị GPS hiện trường thành công!`);
        },
        () => {
          setIsGpsLoading(false);
          const staffName = user?.fullName ?? selected.assignedStaff ?? 'Cán bộ Hiện trường';
          syncedReportService.checkInStaff(selected.id, staffName, {
            lat: selected.coordinates.lat,
            lng: selected.coordinates.lng,
          });
          showToast(`📍 Đã ghi nhận Check-in vị trí hiện trường.`);
        },
        { enableHighAccuracy: true, timeout: 5000 }
      );
    } else {
      setIsGpsLoading(false);
      const staffName = user?.fullName ?? selected.assignedStaff ?? 'Cán bộ Hiện trường';
      syncedReportService.checkInStaff(selected.id, staffName, {
        lat: selected.coordinates.lat,
        lng: selected.coordinates.lng,
      });
      showToast(`📍 Đã ghi nhận Check-in vị trí hiện trường.`);
    }
  };

  const handleAddNote = () => {
    if (!selected || !noteText.trim()) return;
    const staffName = user?.fullName ?? selected.assignedStaff ?? 'Cán bộ Hiện trường';
    syncedReportService.addStaffNote(selected.id, staffName, noteText.trim());
    setNoteText('');
    showToast(`📝 Đã ghi nhật ký thi công hiện trường.`);
  };

  const handleUpdateProgress = (val: number) => {
    if (!selected) return;
    const staffName = user?.fullName ?? selected.assignedStaff ?? 'Cán bộ Hiện trường';
    syncedReportService.addStaffNote(
      selected.id,
      staffName,
      `📈 Cập nhật tiến độ xử lý hiện trường đạt ${val}%.`,
      val
    );
    showToast(`📈 Đã cập nhật tiến độ lên ${val}%.`);
  };

  const handleCompleteTask = () => {
    if (!selected) return;
    const finalPhoto = customPhotoUrl.trim() || selectedEvidencePhoto;
    const staffName = user?.fullName ?? selected.assignedStaff ?? 'Cán bộ Hiện trường';
    syncedReportService.completeStaffTask(
      selected.id,
      staffName,
      finalPhoto,
      'Đã hoàn thành thi công đúng quy chuẩn kỹ thuật đô thị.'
    );
    showToast(`🎉 Đã nộp báo cáo nghiệm thu nhiệm vụ ${selected.code}!`);
  };

  return (
    <main className="portal-page portal-page--soft">
      {/* Toast Banner */}
      {toastMessage ? <div className="admin-toast-banner" role="status">{toastMessage}</div> : null}

      {/* Citizen Call Modal */}
      {showCallModal && selected ? (
        <div className="modal-backdrop" onClick={() => setShowCallModal(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <header className="modal-header">
              <h3>📞 Liên hệ Người phản ánh</h3>
              <button type="button" className="close-btn" onClick={() => setShowCallModal(false)}>
                ✕
              </button>
            </header>
            <div className="modal-body text-center" style={{ textAlign: 'center', padding: '1.5rem' }}>
              <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>👤</div>
              <h3 style={{ margin: '0 0 0.25rem 0', color: '#0F172A' }}>{selected.citizenName}</h3>
              <p style={{ color: '#047857', fontWeight: 800, fontSize: '1.25rem', margin: '0 0 1rem 0' }}>{selected.citizenPhone}</p>
              <p style={{ fontSize: '0.88rem', color: '#64748B', marginBottom: '1.25rem' }}>
                Phản ánh: {selected.title}
              </p>
              <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center' }}>
                <a
                  href={`tel:${selected.citizenPhone.replace(/\s+/g, '')}`}
                  className="button-link button-link--primary"
                  style={{ background: '#059669', padding: '0.6rem 1.25rem' }}
                >
                  📲 Gọi trực tiếp
                </a>
                <Button variant="ghost" onClick={() => setShowCallModal(false)}>
                  Đóng
                </Button>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {/* Header */}
      <header className="portal-header portal-header--staff">
        <Link className="portal-brand" to={ROUTES.HOME}>
          <LogoMark variant="dark" />
          <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.15 }}>
            <strong style={{ color: '#ffffff', fontSize: '1.05rem', fontWeight: 800, letterSpacing: '0.02em' }}>HANOI GUARD</strong>
            <small style={{ color: '#a7f3d0', fontSize: '0.68rem', fontWeight: 700 }}>Make Ha Noi Better</small>
          </div>
        </Link>
        <div>
          <span className="header-role-badge header-role-badge--staff">👷 TRẠM TÁC NGHIỆP CÁN BỘ HIỆN TRƯỜNG</span>
          <p className="eyebrow">Đội Xử lý Hạ tầng &amp; Đô thị Hà Nội</p>
          <h1>Quản lý Nhiệm vụ &amp; Báo cáo Thi công</h1>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <Link className="button-link" to={ROUTES.INTRO} style={{ fontSize: '0.82rem', background: 'rgba(255,255,255,0.15)' }} title="Trang Giới Thiệu — Khám phá nền tảng Hanoi Guard">
            🌿 Giới thiệu
          </Link>
          <Link className="button-link" to={ROUTES.ADMIN_REPORTS} style={{ fontSize: '0.82rem', background: 'rgba(255,255,255,0.15)' }}>
            🏛️ Bàn Làm Việc Admin
          </Link>
          <Link className="button-link" to={ROUTES.HOME} style={{ fontSize: '0.82rem' }}>
            🌐 Xem Bản đồ Công khai
          </Link>
          {user ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', background: '#047857', padding: '0.3rem 0.65rem', borderRadius: '0.5rem', border: '1px solid #059669' }}>
              <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#ECFDF5' }}>👷 {user.fullName}</span>
              <button
                type="button"
                onClick={logout}
                style={{
                  padding: '0.2rem 0.5rem',
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  borderRadius: '0.3rem',
                  border: '1px solid #FCA5A5',
                  background: '#991B1B',
                  color: '#FFFFFF',
                  cursor: 'pointer',
                }}
                title="Đăng xuất để đổi tài khoản"
              >
                🚪 Đăng xuất
              </button>
            </div>
          ) : null}
        </div>
      </header>

      <section className="portal-content portal-content--wide" style={{ padding: '1.25rem 1.5rem' }}>
        {/* Metric summary strip */}
        <div className="staff-metrics-strip">
          <div className="staff-metric-card staff-metric-card--total">
            <div className="metric-icon">📋</div>
            <div>
              <span>Tổng nhiệm vụ</span>
              <strong>{staffOperationalTasks.length}</strong>
            </div>
          </div>
          <div className="staff-metric-card staff-metric-card--progress">
            <div className="metric-icon">🚜</div>
            <div>
              <span>Đang xử lý</span>
              <strong className="text-primary">{staffOperationalTasks.filter((t) => t.status === 'in_progress').length}</strong>
            </div>
          </div>
          <div className="staff-metric-card staff-metric-card--rework">
            <div className="metric-icon">⏳</div>
            <div>
              <span>Mới nhận (Cần làm)</span>
              <strong className="text-warning">
                {staffOperationalTasks.filter((t) => t.status === 'accepted' || t.status === 'new').length}
              </strong>
            </div>
          </div>
          <div className="staff-metric-card staff-metric-card--done">
            <div className="metric-icon">✅</div>
            <div>
              <span>Đã hoàn thành</span>
              <strong className="text-success">{staffOperationalTasks.filter((t) => t.status === 'completed').length}</strong>
            </div>
          </div>
          <div className="staff-metric-card staff-metric-card--offline">
            <div className="metric-icon">📡</div>
            <div>
              <span>Trạng thái kết nối</span>
              <small className="text-success" style={{ fontWeight: 800 }}>
                🟢 Online (Đồng bộ tức thì)
              </small>
            </div>
          </div>
        </div>

        {/* Filter & Search Bar */}
        <div className="staff-filter-bar">
          <div className="search-input-wrapper" style={{ flex: 1, minWidth: '220px' }}>
            <input
              type="text"
              placeholder="🔍 Tìm theo mã HN-2026, tên đường, tên người dân..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="staff-search-input"
            />
          </div>

          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)} className="staff-select">
              <option value="all">Tất cả trạng thái</option>
              <option value="accepted">Mới tiếp nhận (Chưa làm)</option>
              <option value="in_progress">Đang thi công xử lý</option>
              <option value="rework">Cần sửa lại</option>
              <option value="completed">Đã nghiệm thu</option>
            </select>

            <select value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value as typeof priorityFilter)} className="staff-select">
              <option value="all">Tất cả mức ưu tiên</option>
              <option value="urgent">🔴 Khẩn cấp</option>
              <option value="high">🟠 Cao</option>
              <option value="medium">🟡 Trung bình</option>
              <option value="low">🟢 Thấp</option>
            </select>

            {(statusFilter !== 'all' || priorityFilter !== 'all' || searchQuery) && (
              <Button
                variant="ghost"
                onClick={() => {
                  setStatusFilter('all');
                  setPriorityFilter('all');
                  setSearchQuery('');
                }}
                style={{ fontSize: '0.8rem' }}
              >
                Reset lọc
              </Button>
            )}
          </div>
        </div>

        {/* Split Workspace */}
        <div className="staff-split-workspace">
          {/* Left Panel: Task Cards List */}
          <aside className="staff-task-list" aria-label="Danh sách nhiệm vụ">
            <div className="task-list-header">
              <span>DANH SÁCH NHIỆM VỤ ({filteredTasks.length})</span>
            </div>
            <div className="task-list-scroll">
              {filteredTasks.map((task) => {
                const isSelected = selectedId === task.id;
                const isUrgent = task.priority === 'urgent' || task.priority === 'high';

                return (
                  <article
                    key={task.id}
                    className={`staff-task-card ${isSelected ? 'is-selected' : ''} ${isUrgent ? 'is-urgent' : ''}`}
                    onClick={() => {
                      setSelectedId(task.id);
                    }}
                  >
                    <div className="card-top-bar">
                      <span className="task-code">{task.code}</span>
                      <span className={`priority-badge priority-badge--${task.priority}`}>
                        {REPORT_PRIORITY_META[task.priority].label}
                      </span>
                    </div>

                    <h3 className="task-card-title">{task.title}</h3>
                    <p className="task-card-address">📍 {task.address}</p>

                    <div className="task-card-progress-bar">
                      <div className="progress-fill" style={{ width: `${task.progress}%` }} />
                    </div>

                    <div className="card-bottom-bar">
                      <span className={`status-pill status-pill--${task.status}`}>
                        {REPORT_STATUS_META[task.status].label}
                      </span>
                      <span className="progress-percent-text">{task.progress}%</span>
                      {task.checkInLocation ? (
                        <span className="gps-verified-tag" title="Đã xác minh GPS">
                          📍 GPS
                        </span>
                      ) : null}
                    </div>
                  </article>
                );
              })}

              {filteredTasks.length === 0 && (
                <div style={{ padding: '2rem 1rem', textAlign: 'center', color: '#64748B' }}>
                  <p>Không tìm thấy nhiệm vụ phù hợp với bộ lọc.</p>
                </div>
              )}
            </div>
          </aside>

          {/* Right Panel: Detail & Interactive Field Tools */}
          <section className="staff-task-detail" aria-live="polite">
            {selected ? (
              <div className="detail-card-container">
                {/* Header Banner */}
                <div className="staff-detail-banner">
                  <div className="banner-left">
                    <span className="code-pill">{selected.code}</span>
                    <span className={`status-pill status-pill--${selected.status}`}>
                      {REPORT_STATUS_META[selected.status].label}
                    </span>
                    <span className={`priority-badge priority-badge--${selected.priority}`}>
                      Ưu tiên: {REPORT_PRIORITY_META[selected.priority].label}
                    </span>
                  </div>

                  <div className="banner-right">
                    <button type="button" onClick={() => setShowCallModal(true)} className="btn-phone-contact">
                      📞 Gọi Dân ({selected.citizenName})
                    </button>
                    <Link to={`/reports/${selected.id}`} className="btn-map-link" target="_blank">
                      🗺️ Mở Bản đồ Story
                    </Link>
                  </div>
                </div>

                <div className="staff-detail-title-block">
                  <h2>{selected.title}</h2>
                  <p className="address-line">
                    📍 <strong>Vị trí:</strong> {selected.address}, Phường {selected.ward}, {selected.district}
                  </p>
                </div>

                {/* Sub Navigation Tabs inside detail */}
                <div className="staff-detail-tabs">
                  <button
                    type="button"
                    className={`tab-btn ${activeTab === 'details' ? 'active' : ''}`}
                    onClick={() => setActiveTab('details')}
                  >
                    📌 Hiện trạng &amp; Vị trí
                  </button>
                  <button
                    type="button"
                    className={`tab-btn ${activeTab === 'field_log' ? 'active' : ''}`}
                    onClick={() => setActiveTab('field_log')}
                  >
                    📝 Nhật ký Thi công ({selected.fieldNotes?.length || 0})
                  </button>
                  <button
                    type="button"
                    className={`tab-btn ${activeTab === 'evidence' ? 'active' : ''}`}
                    onClick={() => setActiveTab('evidence')}
                  >
                    📸 Bằng chứng Nghiệm thu ({selected.progress}%)
                  </button>
                </div>

                {/* TAB 1: DETAILS & LOCATION */}
                {activeTab === 'details' && (
                  <div className="tab-content-body">
                    <div className="photo-comparison-grid">
                      <div className="photo-card">
                        <span className="photo-tag photo-tag--before">📷 Ảnh Hiện Trạng Tiếp Nhận</span>
                        <img src={selected.image} alt="Hiện trạng" className="photo-preview-img" />
                      </div>

                      {selected.afterImage ? (
                        <div className="photo-card">
                          <span className="photo-tag photo-tag--after">✨ Ảnh Nghiệm Thu Hoàn Thành</span>
                          <img src={selected.afterImage} alt="Nghiệm thu" className="photo-preview-img" />
                        </div>
                      ) : (
                        <div className="photo-card photo-card--placeholder">
                          <span className="photo-tag">📷 Ảnh Sau Thi Công</span>
                          <div className="placeholder-box">
                            <p>Chưa tải ảnh bằng chứng sau khi hoàn thành.</p>
                            <Button size="small" onClick={() => setActiveTab('evidence')}>
                              ＋ Tải ảnh nghiệm thu
                            </Button>
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="info-grid-box">
                      <div className="info-item">
                        <small>Danh mục hạ tầng</small>
                        <strong>{selected.category}</strong>
                      </div>
                      <div className="info-item">
                        <small>Khu vực quản lý</small>
                        <strong>
                          Phường {selected.ward}, {selected.district}
                        </strong>
                      </div>
                      <div className="info-item">
                        <small>Người phản ánh</small>
                        <strong style={{ color: '#166534' }}>
                          👤 {selected.citizenName} · {selected.citizenPhone}
                        </strong>
                      </div>
                      <div className="info-item">
                        <small>Hạn chót SLA</small>
                        <strong className="text-danger">{formatDate(selected.dueDate)}</strong>
                      </div>
                    </div>

                    <div className="description-box">
                      <h4>📄 Nội dung phản ánh từ người dân ({selected.citizenName}):</h4>
                      <p style={{ whiteSpace: 'pre-line', lineHeight: 1.5 }}>"{selected.description}"</p>
                    </div>

                    {/* GPS Verification Box */}
                    <div className="gps-verification-panel">
                      <div className="gps-panel-left">
                        <h4>📍 Định vị GPS Hiện trường Tác nghiệp</h4>
                        {selected.checkInLocation ? (
                          <div className="gps-status-badge text-success">
                            ✓ Đã xác minh: <strong>{selected.checkInLocation}</strong> ({selected.checkedInAt})
                          </div>
                        ) : (
                          <p className="muted-text">Chưa check-in GPS tại vị trí hiện trường.</p>
                        )}
                      </div>

                      <Button onClick={handleGpsCheckIn} disabled={isGpsLoading} style={{ background: '#047857', color: '#FFFFFF' }}>
                        {isGpsLoading ? '⏳ Đang định vị GPS...' : '📍 Xác nhận Check-in GPS'}
                      </Button>
                    </div>
                  </div>
                )}

                {/* TAB 2: FIELD LOG & PROGRESS */}
                {activeTab === 'field_log' && (
                  <div className="tab-content-body">
                    {/* Progress Control Box */}
                    <div className="progress-control-card">
                      <div className="progress-card-top">
                        <h4>📈 Tiến độ xử lý hiện tại</h4>
                        <strong className="progress-big-number">{selected.progress}%</strong>
                      </div>

                      <div className="progress-track-bar">
                        <div className="track-fill" style={{ width: `${selected.progress}%` }} />
                      </div>

                      <div className="progress-quick-btns">
                        {[20, 40, 60, 80, 100].map((val) => (
                          <button
                            key={val}
                            type="button"
                            className={`btn-step ${selected.progress === val ? 'is-active' : ''}`}
                            onClick={() => handleUpdateProgress(val)}
                          >
                            {val}%
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Start Task prompt if accepted */}
                    {(selected.status === 'accepted' || selected.status === 'new') && (
                      <div className="action-prompt-box">
                        <p>
                          💡 Nhiệm vụ đang ở trạng thái <strong>Đã tiếp nhận</strong>. Hãy bấm bắt đầu để thông báo cho hệ thống bạn đang di chuyển đến hiện trường.
                        </p>
                        <Button onClick={handleStartTask} className="button-block" style={{ background: '#059669' }}>
                          🚀 Bắt đầu xử lý hiện trường
                        </Button>
                      </div>
                    )}

                    {/* Field Notes Feed */}
                    <div className="notes-feed-container">
                      <h4>📜 Nhật ký &amp; Cập nhật Hiện trường</h4>

                      <div className="notes-feed-list">
                        {(selected.fieldNotes || []).map((note) => (
                          <div key={note.id} className={`note-feed-item note-feed-item--${note.type || 'note'}`}>
                            <div className="note-header">
                              <strong>{note.author}</strong>
                              <small>{note.timestamp}</small>
                            </div>
                            <p className="note-body">{note.text}</p>
                          </div>
                        ))}
                      </div>

                      {/* Add new note row */}
                      <div className="add-note-input-group">
                        <input
                          type="text"
                          placeholder="Viết ghi chú thi công (ví dụ: Đã xong đào đường hố ga...)"
                          value={noteText}
                          onChange={(e) => setNoteText(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && handleAddNote()}
                          className="note-input"
                        />
                        <Button onClick={handleAddNote} style={{ background: '#047857' }}>
                          Gửi Nhật Ký
                        </Button>
                      </div>
                    </div>
                  </div>
                )}

                {/* TAB 3: EVIDENCE & COMPLETION */}
                {activeTab === 'evidence' && (
                  <div className="tab-content-body">
                    {selected.status === 'completed' ? (
                      <div className="completed-success-card">
                        <div className="success-icon-badge">✅</div>
                        <h3>Nhiệm vụ đã hoàn thành &amp; Đã nộp Báo cáo Nghiệm thu!</h3>
                        <p>Ảnh nghiệm thu đã đăng tải thành công trên bản đồ công khai HANOI GUARD — Make Ha Noi Better.</p>
                        {selected.afterImage ? (
                          <img src={selected.afterImage} alt="Ảnh nghiệm thu" className="completed-preview-img" />
                        ) : null}
                      </div>
                    ) : (
                      <div className="evidence-upload-card">
                        <h3>📸 Tải Ảnh Bằng Chứng Sau Khi Hoàn Thành</h3>
                        <p className="muted-text">
                          Chọn ảnh từ mẫu có sẵn hoặc dán đường dẫn URL ảnh thực tế từ thiết bị di động:
                        </p>

                        <div className="sample-photo-picker">
                          {sampleEvidencePhotos.map((photo, i) => (
                            <div
                              key={i}
                              className={`sample-photo-item ${selectedEvidencePhoto === photo.url ? 'is-selected' : ''}`}
                              onClick={() => {
                                setSelectedEvidencePhoto(photo.url);
                                setCustomPhotoUrl('');
                              }}
                            >
                              <img src={photo.url} alt={photo.label} />
                              <span>{photo.label}</span>
                            </div>
                          ))}
                        </div>

                        <div className="custom-photo-url-row" style={{ marginTop: '1rem' }}>
                          <label style={{ fontSize: '0.82rem', fontWeight: 700, display: 'block', marginBottom: '0.35rem' }}>
                            Hoặc nhập URL ảnh từ máy/máy ảnh hiện trường:
                          </label>
                          <input
                            type="url"
                            placeholder="https://..."
                            value={customPhotoUrl}
                            onChange={(e) => setCustomPhotoUrl(e.target.value)}
                            className="staff-search-input"
                            style={{ width: '100%' }}
                          />
                        </div>

                        <div className="completion-final-box" style={{ marginTop: '1.5rem' }}>
                          <Button
                            onClick={handleCompleteTask}
                            className="button-block"
                            style={{ background: '#16A34A', fontSize: '1rem', padding: '0.85rem' }}
                          >
                            ✓ Xác nhận Hoàn thành Nhiệm vụ &amp; Nộp Báo cáo Nghiệm thu
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ) : (
              <div className="empty-selection-card">
                <p>Vui lòng chọn một nhiệm vụ từ danh sách bên trái để bắt đầu tác nghiệp.</p>
              </div>
            )}
          </section>
        </div>
      </section>
    </main>
  );
}
