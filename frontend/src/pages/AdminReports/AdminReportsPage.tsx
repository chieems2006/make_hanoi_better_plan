import { useMemo, useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { AdminHeader } from '@/components/layout/AdminHeader';
import { Button } from '@/components/ui/Button';
import { REPORT_PRIORITY_META, REPORT_PRIORITIES } from '@/constants/report-priority';
import { REPORT_STATUS_META, REPORT_STATUSES } from '@/constants/report-status';
import { useAuth } from '@/hooks/useAuth';
import { isReportCodeMatch, matchesVietnameseQuery } from '@/utils/vietnamese-search';
import { syncedReportService, type SyncedReport } from '@/services/synced-reports';
import type { ReportPriority, ReportStatus } from '@/types/report.types';
import '../pages.css';

interface AuditLog {
  id: string;
  reportCode: string;
  action: string;
  actor: string;
  time: string;
  details: string;
}

const initialAuditLogs: AuditLog[] = [
  { id: 'al-1', reportCode: 'HN-2026-00101', action: 'Phân công nhiệm vụ', actor: 'Quản trị viên Đô Thị', time: '07:20 - Hôm nay', details: 'Giao cho cán bộ Lê Tuấn Anh (Đội CSGT - Trật tự Ba Đình)' },
  { id: 'al-2', reportCode: 'HN-2026-00103', action: 'Tiếp nhận phản ánh', actor: 'Quản trị viên Đô Thị', time: '08:00 - Hôm nay', details: 'Chuyển Đội Quản lý Duy tu Giao thông số 2 khảo sát vá đường' },
  { id: 'al-3', reportCode: 'HN-2026-00111', action: 'Ghi nhận khẩn', actor: 'Hệ thống AI Triage', time: '07:05 - Hôm nay', details: 'Đồng quan điểm đạt 88 lượt -> Tự động gắn nhãn Rất khẩn cấp' },
];

const formatDate = (value: string) => {
  try {
    return new Intl.DateTimeFormat('vi-VN', { dateStyle: 'short', timeStyle: 'short', timeZone: 'Asia/Bangkok' }).format(new Date(value));
  } catch {
    return value;
  }
};

export function AdminReportsPage() {
  const { user } = useAuth();
  const [reports, setReports] = useState<SyncedReport[]>(() => syncedReportService.getReports());
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(initialAuditLogs);
  const [selectedId, setSelectedId] = useState<string>(() => reports[0]?.id ?? '');

  // Sync with live updates across system
  useEffect(() => {
    const unsubscribe = syncedReportService.subscribe(() => {
      const updated = syncedReportService.getReports();
      setReports(updated);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!selectedId && reports.length > 0) {
      setSelectedId(reports[0].id);
    }
  }, [reports, selectedId]);

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState('');
  const [status, setStatus] = useState<ReportStatus | 'all'>('all');
  const [priority, setPriority] = useState<ReportPriority | 'all'>('all');
  const [ward, setWard] = useState('all');

  // Active Tab inside Detail Panel
  const [detailTab, setDetailTab] = useState<'triage' | 'assign' | 'progress' | 'audit'>('triage');

  // Decision Form
  const [decision, setDecision] = useState<'accept' | 'reject' | 'duplicate'>('accept');
  const [reason, setReason] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedPriority, setSelectedPriority] = useState<ReportPriority>('high');
  const [assignedDept, setAssignedDept] = useState('urban');
  const [assignedStaff, setAssignedStaff] = useState('staff-a');
  const [dueDate, setDueDate] = useState('2026-08-21T17:00');

  // Toast Alert
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const filtered = useMemo(() => {
    return reports.filter((report) => {
      const matchesStatus =
        status === 'all' ||
        (status === 'new' ? report.status === 'new' : report.status === status);
      const matchesPriority = priority === 'all' || report.priority === priority;
      const matchesWard =
        ward === 'all' ||
        report.ward.toLowerCase().includes(ward.toLowerCase()) ||
        report.district.toLowerCase().includes(ward.toLowerCase());
      const matchesQuery =
        !searchQuery.trim() ||
        isReportCodeMatch(report.code, searchQuery) ||
        matchesVietnameseQuery(report.title, searchQuery) ||
        matchesVietnameseQuery(report.address, searchQuery) ||
        matchesVietnameseQuery(report.ward, searchQuery) ||
        matchesVietnameseQuery(report.district, searchQuery) ||
        matchesVietnameseQuery(report.citizenName, searchQuery);

      return matchesStatus && matchesPriority && matchesWard && matchesQuery;
    });
  }, [priority, reports, searchQuery, status, ward]);

  // Auto-switch tab based on selected report status
  const handleSelectReport = (report: SyncedReport) => {
    setSelectedId(report.id);
    setSelectedCategory(report.category);
    setSelectedPriority(report.priority);

    if (report.status === 'new' || report.status === 'rejected' || report.status === 'duplicate') {
      setDetailTab('triage');
      setDecision(report.status === 'rejected' ? 'reject' : report.status === 'duplicate' ? 'duplicate' : 'accept');
      setReason(report.rejectionReason || '');
    } else if (report.status === 'accepted') {
      setDetailTab('assign');
    } else {
      setDetailTab('progress');
    }
  };

  const selected = reports.find((report) => report.id === selectedId) ?? reports[0] ?? null;

  // Handle Triage Decision
  const handleSaveDecision = () => {
    if (!selected) return;

    if (decision === 'accept') {
      syncedReportService.updateReport(
        selected.id,
        {
          status: 'accepted',
          category: selectedCategory || selected.category,
          priority: selectedPriority,
        },
        reason || 'Đã kiểm tra hợp lệ và tiếp nhận xử lý.'
      );

      const log: AuditLog = {
        id: `al-${Date.now()}`,
        reportCode: selected.code,
        action: 'Tiếp nhận phản ánh',
        actor: user?.fullName ?? 'Quản trị viên Đô Thị',
        time: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) + ' - Hôm nay',
        details: `Đã phê duyệt tiếp nhận. Danh mục: ${selectedCategory || selected.category}, Ưu tiên: ${REPORT_PRIORITY_META[selectedPriority].label}. ${reason ? `Chỉ đạo: ${reason}` : ''}`,
      };
      setAuditLogs([log, ...auditLogs]);
      showToast(`✓ Đã duyệt tiếp nhận phản ánh ${selected.code}. Phản ánh hiện đã công khai trên bản đồ.`);
      setDetailTab('assign');
      setReason('');
    } else if (decision === 'reject') {
      const rejReason = reason.trim() || 'Không đủ cơ sở xác thực tại hiện trường.';
      syncedReportService.updateReport(
        selected.id,
        {
          status: 'rejected',
          rejectionReason: rejReason,
        },
        rejReason
      );

      const log: AuditLog = {
        id: `al-${Date.now()}`,
        reportCode: selected.code,
        action: 'Từ chối phản ánh',
        actor: user?.fullName ?? 'Quản trị viên Đô Thị',
        time: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) + ' - Hôm nay',
        details: `Lý do không tiếp nhận: ${rejReason}`,
      };
      setAuditLogs([log, ...auditLogs]);
      showToast(`✕ Đã từ chối phản ánh ${selected.code}. Thông báo đã được gửi tới người dân.`);
      setDetailTab('triage');
    } else {
      // Duplicate
      const dupReason = reason.trim() || 'Phản ánh trùng lặp với sự cố đang được xử lý trên hệ thống.';
      syncedReportService.updateReport(
        selected.id,
        {
          status: 'rejected',
          rejectionReason: dupReason,
        },
        dupReason
      );

      const log: AuditLog = {
        id: `al-${Date.now()}`,
        reportCode: selected.code,
        action: 'Đánh dấu trùng lặp',
        actor: user?.fullName ?? 'Quản trị viên Đô Thị',
        time: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) + ' - Hôm nay',
        details: `Gộp vào phản ánh gốc. Ghi chú: ${dupReason}`,
      };
      setAuditLogs([log, ...auditLogs]);
      showToast(`⇄ Đã đánh dấu trùng lặp cho ${selected.code}.`);
      setDetailTab('triage');
    }
  };

  // Handle Staff Assignment
  const handleAssignStaff = () => {
    if (!selected) return;

    const staffName =
      assignedStaff === 'staff-a'
        ? 'Cán bộ Nguyễn Văn Bình'
        : assignedStaff === 'staff-b'
        ? 'Cán bộ Lê Tuấn Anh'
        : 'Cán bộ Đào Văn Quyết';
    const deptName =
      assignedDept === 'urban'
        ? 'Đội Quản lý & Trật tự Đô thị Quận'
        : assignedDept === 'drainage'
        ? 'Đơn vị Thoát nước Hà Nội'
        : assignedDept === 'lighting'
        ? 'Công ty Chiếu sáng Đô thị'
        : 'Công ty Cây xanh Hà Nội';

    syncedReportService.approveAndAssign(selected.id, {
      staffName,
      staffId: assignedStaff,
      department: deptName,
      dueDate,
      priority: selected.priority,
      adminName: user?.fullName ?? 'Quản trị viên Đô Thị',
      note: reason,
    });

    const log: AuditLog = {
      id: `al-${Date.now()}`,
      reportCode: selected.code,
      action: 'Phân công hiện trường',
      actor: user?.fullName ?? 'Quản trị viên Đô Thị',
      time: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) + ' - Hôm nay',
      details: `Đã giao nhiệm vụ cho ${staffName} (${deptName}). Hạn chót SLA: ${dueDate}`,
    };
    setAuditLogs([log, ...auditLogs]);
    showToast(`✓ Đã giao việc cho ${staffName} xử lý phản ánh ${selected.code}.`);
    setDetailTab('progress');
  };

  const pendingCount = reports.filter((r) => r.status === 'new').length;
  const acceptedCount = reports.filter((r) => r.status === 'accepted').length;
  const inProgressCount = reports.filter((r) => r.status === 'in_progress').length;
  const urgentCount = reports.filter((r) => r.priority === 'urgent').length;

  return (
    <main className="portal-page portal-page--soft">
      {/* Toast Alert */}
      {toastMessage ? (
        <div className="admin-toast-banner" role="status">
          {toastMessage}
        </div>
      ) : null}

      {/* Shared Admin Header */}
      <AdminHeader activeTab="reports" onToast={showToast} />

      <section className="portal-content portal-content--fluid">
        {/* Metric summary bar matching Staff layout */}
        <div className="staff-metrics-strip">
          <button
            type="button"
            className={`staff-metric-card staff-metric-card--total ${status === 'all' && priority === 'all' ? 'is-active-filter' : ''}`}
            onClick={() => {
              setStatus('all');
              setPriority('all');
            }}
            title="Hiển thị tất cả phản ánh"
          >
            <div className="metric-icon">📋</div>
            <div>
              <span>TỔNG PHẢN ÁNH</span>
              <strong>{reports.length}</strong>
            </div>
          </button>

          <button
            type="button"
            className={`staff-metric-card staff-metric-card--rework ${status === 'new' ? 'is-active-filter' : ''}`}
            onClick={() => {
              setStatus(status === 'new' ? 'all' : 'new');
              setPriority('all');
            }}
            title="Nhấn để lọc các phản ánh Mới gửi (Chờ duyệt)"
            style={{ borderColor: pendingCount > 0 ? '#ea580c' : undefined }}
          >
            <div className="metric-icon" style={{ background: '#ffedd5' }}>📥</div>
            <div>
              <span>MỚI GỬI (CHỜ DUYỆT)</span>
              <strong className="text-warning" style={{ color: '#ea580c' }}>{pendingCount}</strong>
            </div>
          </button>

          <button
            type="button"
            className={`staff-metric-card staff-metric-card--offline ${status === 'accepted' ? 'is-active-filter' : ''}`}
            onClick={() => {
              setStatus(status === 'accepted' ? 'all' : 'accepted');
              setPriority('all');
            }}
            title="Nhấn để lọc phản ánh Đã tiếp nhận"
          >
            <div className="metric-icon">⏳</div>
            <div>
              <span>ĐÃ TIẾP NHẬN</span>
              <strong className="text-info">{acceptedCount}</strong>
            </div>
          </button>

          <button
            type="button"
            className={`staff-metric-card staff-metric-card--progress ${status === 'in_progress' ? 'is-active-filter' : ''}`}
            onClick={() => {
              setStatus(status === 'in_progress' ? 'all' : 'in_progress');
              setPriority('all');
            }}
            title="Nhấn để lọc phản ánh Đang thi công"
          >
            <div className="metric-icon">🚧</div>
            <div>
              <span>ĐANG THI CÔNG</span>
              <strong className="text-primary">{inProgressCount}</strong>
            </div>
          </button>

          <button
            type="button"
            className={`staff-metric-card staff-metric-card--done ${priority === 'urgent' ? 'is-active-filter' : ''}`}
            onClick={() => {
              setPriority(priority === 'urgent' ? 'all' : 'urgent');
              setStatus('all');
            }}
            title="Nhấn để lọc các phản ánh Cực kỳ khẩn cấp"
            style={{ borderColor: priority === 'urgent' ? '#dc2626' : undefined }}
          >
            <div className="metric-icon" style={{ background: '#fee2e2' }}>🚨</div>
            <div>
              <span>RẤT KHẨN CẤP</span>
              <strong className="text-danger">{urgentCount}</strong>
            </div>
          </button>
        </div>

        {/* Filters Bar matching Staff layout */}
        <div className="staff-filter-bar">
          <div className="search-input-wrapper" style={{ flex: 1, minWidth: '220px' }}>
            <input
              type="text"
              placeholder="🔍 Tìm theo mã HN-2026, tên đường, tên người dân..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="staff-search-input"
              style={{ width: '100%' }}
            />
          </div>

          <select value={status} onChange={(e) => setStatus(e.target.value as ReportStatus | 'all')} className="staff-select">
            <option value="all">Tất cả Trạng thái ({reports.length})</option>
            {REPORT_STATUSES.map((item) => (
              <option key={item} value={item}>
                {REPORT_STATUS_META[item].label}
              </option>
            ))}
          </select>

          <select value={priority} onChange={(e) => setPriority(e.target.value as ReportPriority | 'all')} className="staff-select">
            <option value="all">Tất cả Mức ưu tiên</option>
            {REPORT_PRIORITIES.map((item) => (
              <option key={item} value={item}>
                {REPORT_PRIORITY_META[item].label}
              </option>
            ))}
          </select>

          <select value={ward} onChange={(e) => setWard(e.target.value)} className="staff-select">
            <option value="all">Tất cả Quận / Phường</option>
            {['Hoàn Kiếm', 'Ba Đình', 'Cầu Giấy', 'Thanh Xuân', 'Đống Đa', 'Hà Đông', 'Hai Bà Trưng', 'Tây Hồ', 'Nam Từ Liêm', 'Bắc Từ Liêm'].map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

          {(status !== 'all' || priority !== 'all' || ward !== 'all' || searchQuery) && (
            <Button
              variant="ghost"
              onClick={() => {
                setStatus('all');
                setPriority('all');
                setWard('all');
                setSearchQuery('');
              }}
              style={{ fontSize: '0.8rem', color: '#dc2626' }}
            >
              ✕ Xóa bộ lọc
            </Button>
          )}
        </div>

        {/* Workspace Grid */}
        <div className="admin-workspace">
          {/* Left Column: Report Queue */}
          <section className="admin-queue" aria-label="Hàng đợi phản ánh">
            <header className="queue-header">
              <strong>DANH SÁCH PHẢN ÁNH ({filtered.length})</strong>
              <small>Tự động đồng bộ thời gian thực</small>
            </header>

            <div className="task-list-scroll">
              {filtered.map((report) => {
                const isPending = report.status === 'new';
                return (
                  <button
                    key={report.id}
                    type="button"
                    className={`admin-report-row ${selectedId === report.id ? 'is-selected' : ''}`}
                    onClick={() => handleSelectReport(report)}
                    style={{
                      borderLeft: isPending ? '4px solid #ea580c' : undefined,
                      background: isPending && selectedId !== report.id ? '#fffaf5' : undefined,
                    }}
                  >
                    <img src={report.image} alt={report.title} className="row-thumb" />
                    <span className="row-details">
                      <small className="code-time">
                        {report.code} · {formatDate(report.submittedAt)}
                        {isPending && <span style={{ color: '#ea580c', fontWeight: 800, marginLeft: '6px' }}>● MỚI GỬI</span>}
                      </small>
                      <strong className="report-row-title">{report.title}</strong>
                      <em className="location-cat">
                        {report.ward} · {report.category} ({report.citizenName})
                      </em>
                      <span className="row-badges">
                        <i className={`status-pill status-pill--${report.status}`}>
                          {isPending ? 'Mới gửi' : REPORT_STATUS_META[report.status].shortLabel}
                        </i>
                        <i className={`priority-label priority-label--${report.priority}`}>
                          {REPORT_PRIORITY_META[report.priority].label}
                        </i>
                      </span>
                    </span>
                  </button>
                );
              })}

              {filtered.length === 0 && (
                <div style={{ padding: '2rem 1rem', textAlign: 'center', color: '#64748B' }}>
                  <p>Không có phản ánh nào phù hợp bộ lọc.</p>
                </div>
              )}
            </div>
          </section>

          {/* Right Column: Active Inspection & Action Detail */}
          <section className="admin-detail" aria-live="polite">
            {selected ? (
              <div className="detail-card-container">
                {/* Staff Detail Dark Navy Top Banner */}
                <div className="staff-detail-banner">
                  <div className="banner-left">
                    <span className="code-pill">{selected.code}</span>
                    <span className={`status-pill status-pill--${selected.status}`}>
                      {selected.status === 'new' ? 'MỚI GỬI (CHỜ DUYỆT)' : REPORT_STATUS_META[selected.status].label}
                    </span>
                    <span className={`priority-badge priority-badge--${selected.priority}`}>
                      ƯU TIÊN: {REPORT_PRIORITY_META[selected.priority].label.toUpperCase()}
                    </span>
                  </div>
                  <div className="banner-right">
                    {selected.status === 'new' && (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            setDetailTab('triage');
                            setDecision('accept');
                          }}
                          style={{
                            padding: '0.4rem 0.75rem',
                            fontSize: '0.8rem',
                            fontWeight: 700,
                            borderRadius: '0.35rem',
                            border: 'none',
                            background: '#10B981',
                            color: '#FFF',
                            cursor: 'pointer',
                          }}
                        >
                          ✓ Duyệt Tiếp Nhận
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setDetailTab('triage');
                            setDecision('reject');
                          }}
                          style={{
                            padding: '0.4rem 0.75rem',
                            fontSize: '0.8rem',
                            fontWeight: 700,
                            borderRadius: '0.35rem',
                            border: 'none',
                            background: '#EF4444',
                            color: '#FFF',
                            cursor: 'pointer',
                          }}
                        >
                          ✕ Từ Chối
                        </button>
                      </>
                    )}
                    <a
                      href={`tel:${selected.citizenPhone.replace(/\s+/g, '')}`}
                      className="btn-phone-contact"
                      title="Gọi điện cho người phản ánh"
                    >
                      📞 Gọi Dân ({selected.citizenName})
                    </a>
                    <Link to={`/reports/${selected.id}`} className="btn-map-link" target="_blank">
                      🗺️ Mở Bản đồ Story
                    </Link>
                  </div>
                </div>

                {/* Staff Title Block */}
                <div className="staff-detail-title-block">
                  <h2>{selected.title}</h2>
                  <p className="address-line">
                    📍 <strong>Vị trí:</strong> {selected.address}, Phường {selected.ward}, Quận {selected.district}, Hà Nội
                  </p>
                </div>

                <dl className="detail-facts">
                  <div>
                    <dt>Vị trí phản ánh</dt>
                    <dd>{selected.address}</dd>
                  </div>
                  <div>
                    <dt>Khu vực Phường/Quận</dt>
                    <dd>
                      Phường {selected.ward}, {selected.district}
                    </dd>
                  </div>
                  <div>
                    <dt>Người gửi &amp; SĐT</dt>
                    <dd style={{ fontWeight: 700, color: '#1e3a2b' }}>
                      👤 {selected.citizenName} · 📞 {selected.citizenPhone}
                    </dd>
                  </div>
                  <div>
                    <dt>Tọa độ GPS</dt>
                    <dd>
                      {selected.coordinates.lat.toFixed(5)}, {selected.coordinates.lng.toFixed(5)}
                    </dd>
                  </div>
                  <div>
                    <dt>Danh mục sự cố</dt>
                    <dd>{selected.category}</dd>
                  </div>
                  <div>
                    <dt>Cộng đồng quan tâm</dt>
                    <dd>🔥 {selected.interestCount} người đồng quan điểm</dd>
                  </div>
                  {selected.assignedStaff ? (
                    <div>
                      <dt>Cán bộ hiện trường</dt>
                      <dd>
                        👤 {selected.assignedStaff} ({selected.assignedDept})
                      </dd>
                    </div>
                  ) : null}
                  {selected.dueDate ? (
                    <div>
                      <dt>Hạn hoàn thành SLA</dt>
                      <dd style={{ color: '#dc2626', fontWeight: 700 }}>⏰ {formatDate(selected.dueDate)}</dd>
                    </div>
                  ) : null}
                </dl>

                {/* Detailed Description Box */}
                <div style={{ background: '#f8faf9', padding: '1rem', borderRadius: '0.6rem', margin: '0 1.25rem 1rem', border: '1px solid #e2ece6' }}>
                  <strong style={{ fontSize: '0.85rem', color: '#1e3a2b', display: 'block', marginBottom: '0.35rem' }}>
                    📝 Mô tả hiện trạng chi tiết từ người dân:
                  </strong>
                  <p style={{ margin: 0, fontSize: '0.88rem', color: '#334155', whiteSpace: 'pre-line', lineHeight: 1.5 }}>
                    {selected.description}
                  </p>
                </div>

                {/* Sub Navigation Tabs inside Admin Detail */}
                <div className="staff-detail-tabs">
                  <button
                    type="button"
                    className={`tab-btn ${detailTab === 'triage' ? 'active' : ''}`}
                    onClick={() => setDetailTab('triage')}
                  >
                    📋 Thẩm Định &amp; Duyệt Tiếp Nhận
                  </button>
                  <button
                    type="button"
                    className={`tab-btn ${detailTab === 'assign' ? 'active' : ''}`}
                    onClick={() => setDetailTab('assign')}
                  >
                    👷 Phân Công Cán Bộ Hiện Trường
                  </button>
                  <button
                    type="button"
                    className={`tab-btn ${detailTab === 'progress' ? 'active' : ''}`}
                    onClick={() => setDetailTab('progress')}
                  >
                    📸 Bằng Chứng &amp; Tiến Độ ({selected.progress ?? 0}%)
                  </button>
                  <button
                    type="button"
                    className={`tab-btn ${detailTab === 'audit' ? 'active' : ''}`}
                    onClick={() => setDetailTab('audit')}
                  >
                    💬 Nhật Ký Xử Lý ({selected.fieldNotes?.length || 0})
                  </button>
                </div>

                <div className="tab-content-body">
                  {/* TAB 1: TRIAGE */}
                  {detailTab === 'triage' && (
                    <section className="decision-panel" aria-labelledby="triage-title">
                      <h3 id="triage-title">📋 Thẩm Định &amp; Quyết Định Tiếp Nhận Phản Ánh</h3>

                      {selected.status === 'rejected' && (
                        <div style={{ padding: '1rem', background: '#FEF2F2', border: '1px solid #FCA5A5', borderRadius: '0.5rem', marginTop: '0.75rem', marginBottom: '0.75rem' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#B91C1C', fontWeight: 700 }}>
                            <span style={{ fontSize: '1.1rem' }}>✕</span>
                            <span>Phản ánh này ĐÃ BỊ TỪ CHỐI TIẾP NHẬN</span>
                          </div>
                          <p style={{ margin: '0.4rem 0 0', fontSize: '0.88rem', color: '#7F1D1D' }}>
                            <strong>Lý do từ chối:</strong> {selected.rejectionReason || 'Không đủ cơ sở xác thực tại hiện trường.'}
                          </p>
                          <p style={{ margin: '0.25rem 0 0', fontSize: '0.78rem', color: '#991B1B' }}>
                            Người dân đã nhận được thông báo về kết quả thẩm định này. Bạn có thể chọn <em>"Phê duyệt tiếp nhận"</em> bên dưới nếu muốn mở lại phản ánh.
                          </p>
                        </div>
                      )}

                      <div className="segmented-control segmented-control--three" style={{ marginTop: '0.75rem' }}>
                        {(['accept', 'reject', 'duplicate'] as const).map((item) => (
                          <label key={item} className="segmented-item">
                            <input type="radio" name="decision" checked={decision === item} onChange={() => setDecision(item)} />
                            <span>
                              {item === 'accept' ? '✓ Phê duyệt tiếp nhận' : item === 'reject' ? '✕ Từ chối phản ánh' : '⇄ Đánh dấu trùng lặp'}
                            </span>
                          </label>
                        ))}
                      </div>

                      {decision === 'accept' && (
                        <div className="form-grid form-grid--two" style={{ marginTop: '1rem' }}>
                          <label className="field">
                            <span>Danh mục hạ tầng chuẩn hóa</span>
                            <select
                              value={selectedCategory || selected.category}
                              onChange={(e) => setSelectedCategory(e.target.value)}
                              className="staff-select"
                            >
                              <option value="Đường, vỉa hè">Đường, vỉa hè</option>
                              <option value="Thoát nước">Thoát nước - Ngập lụt</option>
                              <option value="Chiếu sáng">Chiếu sáng công cộng</option>
                              <option value="Cây xanh">Cây xanh - Công viên</option>
                              <option value="Vệ sinh">Môi trường - Rác thải</option>
                              <option value="Trật tự đô thị">Trật tự đô thị</option>
                            </select>
                          </label>

                          <label className="field">
                            <span>Phân cấp mức độ ưu tiên SLA</span>
                            <select
                              value={selectedPriority}
                              onChange={(e) => setSelectedPriority(e.target.value as ReportPriority)}
                              className="staff-select"
                            >
                              {REPORT_PRIORITIES.map((item) => (
                                <option key={item} value={item}>
                                  {REPORT_PRIORITY_META[item].label}
                                </option>
                              ))}
                            </select>
                          </label>
                        </div>
                      )}

                      {decision === 'reject' && (
                        <div style={{ marginTop: '0.8rem' }}>
                          <span style={{ fontSize: '0.8rem', fontWeight: 600, color: '#475569', display: 'block', marginBottom: '0.35rem' }}>
                            Chọn nhanh lý do từ chối mẫu:
                          </span>
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '0.5rem' }}>
                            {[
                              'Không thuộc phạm vi thẩm quyền xử lý đô thị',
                              'Vị trí không xác thực hoặc ngoài hiện trường',
                              'Ảnh không rõ ràng, không đủ căn cứ xác minh',
                              'Sự cố đã được khắc phục hoàn tất trước đó',
                              'Nội dung phản ánh không đúng sự thật',
                            ].map((preset) => (
                              <button
                                key={preset}
                                type="button"
                                onClick={() => setReason(preset)}
                                style={{
                                  padding: '0.25rem 0.5rem',
                                  fontSize: '0.75rem',
                                  borderRadius: '0.35rem',
                                  border: '1px solid #E2E8F0',
                                  background: reason === preset ? '#FEE2E2' : '#F8FAFC',
                                  color: reason === preset ? '#991B1B' : '#475569',
                                  cursor: 'pointer',
                                }}
                              >
                                {preset}
                              </button>
                            ))}
                          </div>
                          <label className="field">
                            <span>Lý do từ chối phản ánh (Gửi thông báo tới người dân) *</span>
                            <textarea
                              rows={3}
                              placeholder="Nhập lý do chi tiết để người dân nắm rõ..."
                              value={reason}
                              onChange={(e) => setReason(e.target.value)}
                              className="note-input"
                            />
                          </label>
                        </div>
                      )}

                      {decision === 'duplicate' && (
                        <label className="field" style={{ marginTop: '0.8rem' }}>
                          <span>Mã phản ánh gốc hoặc Lý do gộp trùng lặp *</span>
                          <textarea
                            rows={3}
                            placeholder="Ví dụ: Trùng với sự cố HN-2026-00101 đang được xử lý..."
                            value={reason}
                            onChange={(e) => setReason(e.target.value)}
                            className="note-input"
                          />
                        </label>
                      )}

                      {decision === 'accept' && (
                        <label className="field" style={{ marginTop: '0.8rem' }}>
                          <span>Ghi chú hoặc Chỉ đạo khảo sát ban đầu (Tùy chọn)</span>
                          <textarea
                            rows={2}
                            placeholder="Nhập yêu cầu chỉ đạo cho đơn vị tiếp nhận..."
                            value={reason}
                            onChange={(e) => setReason(e.target.value)}
                            className="note-input"
                          />
                        </label>
                      )}

                      <Button
                        onClick={handleSaveDecision}
                        disabled={decision !== 'accept' && !reason.trim()}
                        className="btn-save-decision"
                        style={{
                          marginTop: '1rem',
                          width: '100%',
                          background:
                            decision === 'reject'
                              ? '#DC2626'
                              : decision === 'duplicate'
                              ? '#D97706'
                              : '#1E3A2B',
                          color: '#FFF',
                        }}
                      >
                        {decision === 'reject'
                          ? '✕ Xác Nhận Từ Chối & Gửi Thông Báo Tới Dân'
                          : decision === 'duplicate'
                          ? '⇄ Xác Nhận Đánh Dấu Trùng Lặp & Đóng Phản Ánh'
                          : '✓ Phê Duyệt Tiếp Nhận & Chuyển Bước Phân Công'}
                      </Button>
                    </section>
                  )}

                  {/* TAB 2: ASSIGNMENT */}
                  {detailTab === 'assign' && (
                    <section className="decision-panel" aria-labelledby="assign-title">
                      <h3 id="assign-title">👷 Phân Công Đơn Vị &amp; Cán Bộ Hiện Trường</h3>

                      <div className="form-grid form-grid--two" style={{ marginTop: '1rem' }}>
                        <label className="field">
                          <span>Đơn vị chuyên trách</span>
                          <select value={assignedDept} onChange={(e) => setAssignedDept(e.target.value)} className="staff-select">
                            <option value="urban">Đội Quản lý &amp; Trật tự Đô thị Quận</option>
                            <option value="drainage">Đơn vị Thoát nước Hà Nội</option>
                            <option value="lighting">Công ty Chiếu sáng Đô thị</option>
                            <option value="trees">Công ty Cây xanh Hà Nội</option>
                          </select>
                        </label>

                        <label className="field">
                          <span>Cán bộ phụ trách tác nghiệp hiện trường</span>
                          <select value={assignedStaff} onChange={(e) => setAssignedStaff(e.target.value)} className="staff-select">
                            <option value="staff-a">Cán bộ Nguyễn Văn Bình (Khu vực Đống Đa - Hoàn Kiếm)</option>
                            <option value="staff-b">Cán bộ Lê Tuấn Anh (Khu vực Ba Đình - Tây Hồ)</option>
                            <option value="staff-c">Cán bộ Đào Văn Quyết (Khu vực Cầu Giấy - Nam Từ Liêm)</option>
                          </select>
                        </label>
                      </div>

                      <label className="field" style={{ marginTop: '0.8rem' }}>
                        <span>Hạn chót hoàn thành theo Cam kết SLA</span>
                        <input
                          type="datetime-local"
                          value={dueDate}
                          onChange={(e) => setDueDate(e.target.value)}
                          className="staff-search-input"
                          style={{ width: '100%' }}
                        />
                      </label>

                      <Button
                        onClick={handleAssignStaff}
                        className="btn-save-decision"
                        style={{ marginTop: '1rem', width: '100%', background: '#047857' }}
                      >
                        🚀 Giao Nhiệm Vụ Cho Cán Bộ Hiện Trường Ngay
                      </Button>
                    </section>
                  )}

                  {/* TAB 3: PROGRESS & EVIDENCE */}
                  {detailTab === 'progress' && (
                    <div className="progress-tab-block">
                      <div className="progress-control-card" style={{ marginBottom: '1.25rem' }}>
                        <div className="progress-card-top">
                          <h4>📊 Tiến độ xử lý thực tế</h4>
                          <strong className="progress-big-number">{selected.progress ?? 0}%</strong>
                        </div>
                        <div className="progress-track-bar">
                          <div className="track-fill" style={{ width: `${selected.progress ?? 0}%` }} />
                        </div>
                        {selected.checkInLocation && (
                          <p style={{ margin: '0.5rem 0 0', fontSize: '0.8rem', color: '#047857' }}>
                            📍 <strong>GPS Check-in:</strong> {selected.checkInLocation} ({selected.checkedInAt})
                          </p>
                        )}
                      </div>

                      <div className="photo-comparison-grid">
                        <div className="photo-card">
                          <span className="photo-tag photo-tag--before">📷 Ảnh Hiện Trạng Người Dân Gửi</span>
                          <img src={selected.image} alt="Gốc" className="photo-preview-img" />
                        </div>

                        {selected.afterImage ? (
                          <div className="photo-card">
                            <span className="photo-tag photo-tag--after">✨ Ảnh Nghiệm Thu Đã Thi Công Xong</span>
                            <img src={selected.afterImage} alt="Nghiệm thu" className="photo-preview-img" />
                          </div>
                        ) : (
                          <div className="photo-card photo-card--placeholder">
                            <span className="photo-tag">📷 Bằng Chứng Nghiệm Thu</span>
                            <div className="placeholder-box">
                              <p>Cán bộ hiện trường đang xử lý. Ảnh nghiệm thu sẽ tự động xuất hiện tại đây sau khi cán bộ hoàn tất và báo cáo.</p>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* TAB 4: AUDIT LOGS FOR THIS REPORT */}
                  {detailTab === 'audit' && (
                    <div className="audit-log-list">
                      {(selected.fieldNotes || []).map((note) => (
                        <div key={note.id} className="audit-log-item">
                          <div className="audit-item-top">
                            <strong className="log-code">{selected.code}</strong>
                            <span className="log-action-badge">{note.type === 'gps' ? '📍 GPS Check-in' : note.type === 'photo' ? '📸 Nghiệm thu' : '📝 Ghi chú tác nghiệp'}</span>
                            <small className="log-time">{note.timestamp}</small>
                          </div>
                          <p className="log-details">{note.text}</p>
                          <span className="log-actor">
                            Tác giả: <strong>{note.author}</strong>
                          </span>
                        </div>
                      ))}

                      {(!selected.fieldNotes || selected.fieldNotes.length === 0) && (
                        <p style={{ color: '#64748B', textAlign: 'center', padding: '1.5rem' }}>
                          Chưa có vết audit log riêng cho phản ánh này.
                        </p>
                      )}
                    </div>
                  )}
                </div>

                <div className="page-alert page-alert--info" style={{ margin: '1.25rem' }}>
                  ℹ️ Mọi thao tác phê duyệt, phân công và xử lý SLA được ghi vết tự động trong Hệ thống Audit Log và đồng bộ tới cán bộ hiện trường và người dân.
                </div>
              </div>
            ) : (
              <div className="empty-panel">
                <strong>Vui lòng chọn một phản ánh từ danh sách bên trái để tác nghiệp</strong>
              </div>
            )}
          </section>
        </div>
      </section>
    </main>
  );
}
