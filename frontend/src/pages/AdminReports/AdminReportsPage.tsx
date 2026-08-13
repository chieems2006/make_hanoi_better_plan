import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AdminHeader } from '@/components/layout/AdminHeader';
import { Button } from '@/components/ui/Button';
import { REPORT_PRIORITY_META, REPORT_PRIORITIES } from '@/constants/report-priority';
import { REPORT_STATUS_META, REPORT_STATUSES } from '@/constants/report-status';
import { ROUTES } from '@/constants/routes';
import { useAuth } from '@/hooks/useAuth';
import { getSynchronizedAdminReports } from '@/services/mock/map.mock';
import type { ReportPriority, ReportStatus } from '@/types/report.types';
import '../pages.css';

interface AdminReport {
  id: string;
  code: string;
  title: string;
  address: string;
  district: string;
  ward: string;
  category: string;
  status: ReportStatus;
  priority: ReportPriority;
  interestCount: number;
  version: number;
  image: string;
  afterImage?: string;
  submittedAt: string;
  citizenName: string;
  citizenPhone: string;
  description: string;
  assignedStaff?: string;
  assignedDept?: string;
  dueDate?: string;
  progress?: number;
  checkInLocation?: string;
  checkedInAt?: string;
}

interface AuditLog {
  id: string;
  reportCode: string;
  action: string;
  actor: string;
  time: string;
  details: string;
}

const initialQueue: AdminReport[] = getSynchronizedAdminReports();

const initialAuditLogs: AuditLog[] = [

  { id: 'al-1', reportCode: 'HN-2026-00124', action: 'Phân công nhiệm vụ', actor: 'Quản trị viên Đô Thị', time: '10:25 - 06/08/2026', details: 'Giao cho cán bộ Nguyễn Văn Bình (Đơn vị Thoát nước Hà Nội)' },
  { id: 'al-2', reportCode: 'HN-2026-00118', action: 'Tiếp nhận phản ánh', actor: 'Quản trị viên Đô Thị', time: '08:00 - 06/08/2026', details: 'Chuyển Đội Quản lý Đô thị khảo sát hạ tầng vỉa hè' },
  { id: 'al-3', reportCode: 'HN-2026-00137', action: 'Ghi nhận khẩn', actor: 'Hệ thống AI Triage', time: '08:11 - 07/08/2026', details: 'Đồng quan điểm đạt 36 lượt -> Tự động gắn nhãn Rất khẩn cấp' },
];

const formatDate = (value: string) => new Intl.DateTimeFormat('vi-VN', { dateStyle: 'short', timeStyle: 'short', timeZone: 'Asia/Bangkok' }).format(new Date(value));

export function AdminReportsPage() {
  const { user, logout } = useAuth();
  const [reports, setReports] = useState<AdminReport[]>(initialQueue);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(initialAuditLogs);
  const [selectedId, setSelectedId] = useState(initialQueue[0]?.id ?? '');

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
  const [dueDate, setDueDate] = useState('2026-08-08T17:00');

  // Toast Alert
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const filtered = useMemo(() => reports.filter((report) => {
    const matchesStatus = status === 'all' || report.status === status;
    const matchesPriority = priority === 'all' || report.priority === priority;
    const matchesWard = ward === 'all' || report.ward.toLowerCase().includes(ward.toLowerCase()) || report.district.toLowerCase().includes(ward.toLowerCase());
    const matchesQuery = searchQuery === ''
      || report.code.toLowerCase().includes(searchQuery.toLowerCase())
      || report.title.toLowerCase().includes(searchQuery.toLowerCase())
      || report.address.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesStatus && matchesPriority && matchesWard && matchesQuery;
  }), [priority, reports, searchQuery, status, ward]);

  // Auto-switch tab based on selected report status
  const handleSelectReport = (report: AdminReport) => {
    setSelectedId(report.id);
    setSelectedCategory(report.category);
    setSelectedPriority(report.priority);

    if (report.status === 'new') {
      setDetailTab('triage');
      setDecision('accept');
    } else if (report.status === 'accepted') {
      setDetailTab('assign');
    } else {
      setDetailTab('progress');
    }
  };

  const selected = reports.find((report) => report.id === selectedId) ?? null;

  // Handle Triage Decision
  const handleSaveDecision = () => {
    if (!selected) return;

    if (decision === 'accept') {
      const updated = reports.map((r) => r.id === selected.id ? {
        ...r,
        status: 'accepted' as ReportStatus,
        category: selectedCategory || r.category,
        priority: selectedPriority,
        version: r.version + 1,
      } : r);
      setReports(updated);

      const log: AuditLog = {
        id: `al-${Date.now()}`,
        reportCode: selected.code,
        action: 'Tiếp nhận phản ánh',
        actor: user?.fullName ?? 'Quản trị viên Đô Thị',
        time: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) + ' - Hôm nay',
        details: `Đã phê duyệt tiếp nhận. Danh mục: ${selectedCategory || selected.category}, Ưu tiên: ${REPORT_PRIORITY_META[selectedPriority].label}. ${reason ? `Chỉ đạo: ${reason}` : ''}`,
      };
      setAuditLogs([log, ...auditLogs]);
      showToast(`✓ Đã duyệt tiếp nhận phản ánh ${selected.code}.`);
      setDetailTab('assign');
    } else if (decision === 'reject') {
      const updated = reports.map((r) => r.id === selected.id ? {
        ...r,
        status: 'rejected' as ReportStatus,
        version: r.version + 1,
      } : r);
      setReports(updated);

      const log: AuditLog = {
        id: `al-${Date.now()}`,
        reportCode: selected.code,
        action: 'Từ chối phản ánh',
        actor: user?.fullName ?? 'Quản trị viên Đô Thị',
        time: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) + ' - Hôm nay',
        details: `Lý do không tiếp nhận: ${reason}`,
      };
      setAuditLogs([log, ...auditLogs]);
      showToast(`✕ Đã từ chối phản ánh ${selected.code}.`);
    } else {
      // Duplicate
      const updated = reports.map((r) => r.id === selected.id ? {
        ...r,
        status: 'rejected' as ReportStatus,
        version: r.version + 1,
      } : r);
      setReports(updated);

      const log: AuditLog = {
        id: `al-${Date.now()}`,
        reportCode: selected.code,
        action: 'Đánh dấu trùng lặp',
        actor: user?.fullName ?? 'Quản trị viên Đô Thị',
        time: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) + ' - Hôm nay',
        details: `Gộp vào phản ánh gốc. ${reason ? `Ghi chú: ${reason}` : ''}`,
      };
      setAuditLogs([log, ...auditLogs]);
      showToast(`⇄ Đã đánh dấu trùng lặp cho ${selected.code}.`);
    }

    setReason('');
  };

  // Handle Staff Assignment
  const handleAssignStaff = () => {
    if (!selected) return;

    const staffName = assignedStaff === 'staff-a' ? 'Cán bộ Nguyễn Văn Bình' : assignedStaff === 'staff-b' ? 'Cán bộ Trần Thu B' : 'Cán bộ Lê Hoàng C';
    const deptName = assignedDept === 'urban' ? 'Đội Quản lý Đô thị' : assignedDept === 'drainage' ? 'Đơn vị Thoát nước Hà Nội' : assignedDept === 'lighting' ? 'Công ty Chiếu sáng Đô thị' : 'Công ty Cây xanh Hà Nội';

    const updated = reports.map((r) => r.id === selected.id ? {
      ...r,
      status: 'in_progress' as ReportStatus,
      assignedStaff: staffName,
      assignedDept: deptName,
      dueDate,
      progress: r.progress ?? 10,
      version: r.version + 1,
    } : r);
    setReports(updated);

    const log: AuditLog = {
      id: `al-${Date.now()}`,
      reportCode: selected.code,
      action: 'Phân công hiện trường',
      actor: user?.fullName ?? 'Quản trị viên Đô Thị',
      time: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) + ' - Hôm nay',
      details: `Đã giao nhiệm vụ cho ${staffName} (${deptName}). Hạn chót SLA: ${dueDate}`,
    };
    setAuditLogs([log, ...auditLogs]);
    showToast(`✓ Đã giao việc cho ${staffName} xử lý ${selected.code}.`);
    setDetailTab('progress');
  };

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
            onClick={() => { setStatus('all'); setPriority('all'); }}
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
            onClick={() => { setStatus(status === 'new' ? 'all' : 'new'); setPriority('all'); }}
            title="Nhấn để lọc các phản ánh Mới gửi"
          >
            <div className="metric-icon">📥</div>
            <div>
              <span>MỚI GỬI (CHỜ DUYỆT)</span>
              <strong className="text-warning">{reports.filter((r) => r.status === 'new').length}</strong>
            </div>
          </button>

          <button
            type="button"
            className={`staff-metric-card staff-metric-card--offline ${status === 'accepted' ? 'is-active-filter' : ''}`}
            onClick={() => { setStatus(status === 'accepted' ? 'all' : 'accepted'); setPriority('all'); }}
            title="Nhấn để lọc phản ánh Đã tiếp nhận"
          >
            <div className="metric-icon">⏳</div>
            <div>
              <span>ĐÃ TIẾP NHẬN</span>
              <strong className="text-info">{reports.filter((r) => r.status === 'accepted').length}</strong>
            </div>
          </button>

          <button
            type="button"
            className={`staff-metric-card staff-metric-card--progress ${status === 'in_progress' ? 'is-active-filter' : ''}`}
            onClick={() => { setStatus(status === 'in_progress' ? 'all' : 'in_progress'); setPriority('all'); }}
            title="Nhấn để lọc phản ánh Đang thi công"
          >
            <div className="metric-icon">🚧</div>
            <div>
              <span>ĐANG THI CÔNG</span>
              <strong className="text-primary">{reports.filter((r) => r.status === 'in_progress').length}</strong>
            </div>
          </button>

          <button
            type="button"
            className={`staff-metric-card staff-metric-card--done ${priority === 'urgent' ? 'is-active-filter' : ''}`}
            onClick={() => { setPriority(priority === 'urgent' ? 'all' : 'urgent'); setStatus('all'); }}
            title="Nhấn để lọc các phản ánh Cực kỳ khẩn cấp"
            style={{ borderColor: priority === 'urgent' ? '#dc2626' : undefined }}
          >
            <div className="metric-icon" style={{ background: '#fee2e2' }}>🚨</div>
            <div>
              <span>RẤT KHẨN CẤP</span>
              <strong className="text-danger">{reports.filter((r) => r.priority === 'urgent').length}</strong>
            </div>
          </button>
        </div>

        {/* Filters Bar matching Staff layout */}
        <div className="staff-filter-bar">
          <div className="search-input-wrapper" style={{ flex: 1, minWidth: '220px' }}>
            <input
              type="text"
              placeholder="🔍 Tìm theo mã HN-2026, tên đường, khu vực..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="staff-search-input"
              style={{ width: '100%' }}
            />
          </div>

          <select value={status} onChange={(e) => setStatus(e.target.value as ReportStatus | 'all')} className="staff-select">
            <option value="all">Tất cả Trạng thái ({reports.length})</option>
            {REPORT_STATUSES.map((item) => (
              <option key={item} value={item}>{REPORT_STATUS_META[item].label}</option>
            ))}
          </select>

          <select value={priority} onChange={(e) => setPriority(e.target.value as ReportPriority | 'all')} className="staff-select">
            <option value="all">Tất cả Mức ưu tiên</option>
            {REPORT_PRIORITIES.map((item) => (
              <option key={item} value={item}>{REPORT_PRIORITY_META[item].label}</option>
            ))}
          </select>

          <select value={ward} onChange={(e) => setWard(e.target.value)} className="staff-select">
            <option value="all">Tất cả Quận / Phường</option>
            {['Hoàn Kiếm', 'Ba Đình', 'Cầu Giấy', 'Thanh Xuân', 'Đống Đa', 'Hà Đông'].map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>

          {(status !== 'all' || priority !== 'all' || ward !== 'all' || searchQuery) && (
            <Button variant="ghost" onClick={() => { setStatus('all'); setPriority('all'); setWard('all'); setSearchQuery(''); }} style={{ fontSize: '0.8rem', color: '#dc2626' }}>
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
              <small>Tự động sắp xếp theo thứ tự ưu tiên SLA</small>
            </header>

            <div className="task-list-scroll">
              {filtered.map((report) => (
                <button
                  key={report.id}
                  type="button"
                  className={`admin-report-row ${selectedId === report.id ? 'is-selected' : ''}`}
                  onClick={() => handleSelectReport(report)}
                >
                  <img src={report.image} alt={report.title} className="row-thumb" />
                  <span className="row-details">
                    <small className="code-time">{report.code} · {formatDate(report.submittedAt)}</small>
                    <strong className="report-row-title">{report.title}</strong>
                    <em className="location-cat">{report.ward} · {report.category} ({report.interestCount} đồng quan điểm)</em>
                    <span className="row-badges">
                      <i className={`status-pill status-pill--${report.status}`}>
                        {REPORT_STATUS_META[report.status].shortLabel}
                      </i>
                      <i className={`priority-label priority-label--${report.priority}`}>
                        {REPORT_PRIORITY_META[report.priority].label}
                      </i>
                    </span>
                  </span>
                </button>
              ))}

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
                      {REPORT_STATUS_META[selected.status].label}
                    </span>
                    <span className={`priority-badge priority-badge--${selected.priority}`}>
                      ƯU TIÊN: {REPORT_PRIORITY_META[selected.priority].label.toUpperCase()}
                    </span>
                  </div>
                  <div className="banner-right">
                    <a
                      href={`tel:${selected.citizenPhone.replace(/\s+/g, '')}`}
                      className="btn-phone-contact"
                      title="Gọi điện cho người phản ánh"
                    >
                      📞 Gọi Dân ({selected.citizenName})
                    </a>
                    <Link
                      to={`/reports/${selected.id}`}
                      className="btn-map-link"
                      target="_blank"
                    >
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
                  <div><dt>Vị trí phản ánh</dt><dd>{selected.address}</dd></div>
                  <div><dt>Khu vực Phường/Quận</dt><dd>Phường {selected.ward}, {selected.district}</dd></div>
                  <div><dt>Danh mục hạ tầng</dt><dd>{selected.category}</dd></div>
                  <div><dt>Cộng đồng quan tâm</dt><dd>🔥 {selected.interestCount} người đồng quan điểm</dd></div>
                  {selected.assignedStaff ? (
                    <div><dt>Cán bộ hiện trường</dt><dd>👤 {selected.assignedStaff} ({selected.assignedDept})</dd></div>
                  ) : null}
                </dl>

                {/* Sub Navigation Tabs inside Admin Detail */}
                <div className="staff-detail-tabs">
                  <button
                    type="button"
                    className={`tab-btn ${detailTab === 'triage' ? 'active' : ''}`}
                    onClick={() => setDetailTab('triage')}
                  >
                    📋 Triage &amp; Duyệt
                  </button>
                  <button
                    type="button"
                    className={`tab-btn ${detailTab === 'assign' ? 'active' : ''}`}
                    onClick={() => setDetailTab('assign')}
                  >
                    👷 Điều Phối Hiện Trường
                  </button>
                  <button
                    type="button"
                    className={`tab-btn ${detailTab === 'progress' ? 'active' : ''}`}
                    onClick={() => setDetailTab('progress')}
                  >
                    📸 Bằng Chứng &amp; Tiến Độ
                  </button>
                  <button
                    type="button"
                    className={`tab-btn ${detailTab === 'audit' ? 'active' : ''}`}
                    onClick={() => setDetailTab('audit')}
                  >
                    💬 Nhật Ký Trao Đổi ({auditLogs.filter((l) => l.reportCode === selected.code).length})
                  </button>
                </div>

                <div className="tab-content-body">
                  {/* TAB 1: TRIAGE */}
                  {detailTab === 'triage' && (
                    <section className="decision-panel" aria-labelledby="triage-title">
                      <h3 id="triage-title">📋 Thẩm Định &amp; Quyết Định Triage Phản Ánh</h3>

                      <div className="segmented-control segmented-control--three" style={{ marginTop: '0.75rem' }}>
                        {(['accept', 'reject', 'duplicate'] as const).map((item) => (
                          <label key={item} className="segmented-item">
                            <input
                              type="radio"
                              name="decision"
                              checked={decision === item}
                              onChange={() => setDecision(item)}
                            />
                            <span>
                              {item === 'accept' ? '✓ Phê duyệt tiếp nhận' : item === 'reject' ? '✕ Từ chối phản ánh' : '⇄ Đánh dấu trùng lặp'}
                            </span>
                          </label>
                        ))}
                      </div>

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
                              <option key={item} value={item}>{REPORT_PRIORITY_META[item].label}</option>
                            ))}
                          </select>
                        </label>
                      </div>

                      {decision !== 'accept' ? (
                        <label className="field" style={{ marginTop: '0.8rem' }}>
                          <span>{decision === 'reject' ? 'Lý do từ chối phản ánh *' : 'Mã phản ánh gốc để gộp trùng lặp *'}</span>
                          <textarea
                            rows={3}
                            placeholder={decision === 'reject' ? 'Ví dụ: Phản ánh nằm ngoài phạm vi xử lý đô thị...' : 'Ví dụ: Trùng với phản ánh HN-2026-00120'}
                            value={reason}
                            onChange={(e) => setReason(e.target.value)}
                            className="note-input"
                          />
                        </label>
                      ) : (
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
                        style={{ marginTop: '1rem', width: '100%', background: '#1e3a2b' }}
                      >
                        Lưu Quyết Định &amp; Chuyển Bước Điều Phối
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
                            <option value="urban">Đội Quản lý Đô thị Quận</option>
                            <option value="drainage">Đơn vị Thoát nước Hà Nội</option>
                            <option value="lighting">Công ty Chiếu sáng Đô thị</option>
                            <option value="trees">Công ty Cây xanh Hà Nội</option>
                          </select>
                        </label>

                        <label className="field">
                          <span>Cán bộ phụ trách tác nghiệp</span>
                          <select value={assignedStaff} onChange={(e) => setAssignedStaff(e.target.value)} className="staff-select">
                            <option value="staff-a">Cán bộ Nguyễn Văn Bình (Đang có 2 việc)</option>
                            <option value="staff-b">Cán bộ Trần Thu B (Đang có 1 việc)</option>
                            <option value="staff-c">Cán bộ Lê Hoàng C (Sẵn sàng)</option>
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
                        🚀 Giao Nhiệm Vụ &amp; Gửi Thông Báo Tác Nghiệp
                      </Button>
                    </section>
                  )}

                  {/* TAB 3: PROGRESS & EVIDENCE */}
                  {detailTab === 'progress' && (
                    <div className="progress-tab-block">
                      <div className="progress-control-card" style={{ marginBottom: '1.25rem' }}>
                        <div className="progress-card-top">
                          <h4>📊 Tiến độ hoàn thành thực tế</h4>
                          <strong className="progress-big-number">{selected.progress ?? 0}%</strong>
                        </div>
                        <div className="progress-track-bar">
                          <div className="track-fill" style={{ width: `${selected.progress ?? 0}%` }} />
                        </div>
                      </div>

                      <div className="photo-comparison-grid">
                        <div className="photo-card">
                          <span className="photo-tag photo-tag--before">📷 Ảnh Phản Ánh Gốc</span>
                          <img src={selected.image} alt="Gốc" className="photo-preview-img" />
                        </div>

                        {selected.afterImage ? (
                          <div className="photo-card">
                            <span className="photo-tag photo-tag--after">✨ Ảnh Nghiệm Thu Đã Thi Công</span>
                            <img src={selected.afterImage} alt="Nghiệm thu" className="photo-preview-img" />
                          </div>
                        ) : (
                          <div className="photo-card photo-card--placeholder">
                            <span className="photo-tag">📷 Bằng Chứng Nghiệm Thu</span>
                            <div className="placeholder-box">
                              <p>Cán bộ hiện trường đang thi công. Ảnh nghiệm thu sẽ tự động xuất hiện tại đây sau khi cán bộ upload.</p>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* TAB 4: AUDIT LOGS FOR THIS REPORT */}
                  {detailTab === 'audit' && (
                    <div className="audit-log-list">
                      {auditLogs.filter((l) => l.reportCode === selected.code).map((log) => (
                        <div key={log.id} className="audit-log-item">
                          <div className="audit-item-top">
                            <strong className="log-code">{log.reportCode}</strong>
                            <span className="log-action-badge">{log.action}</span>
                            <small className="log-time">{log.time}</small>
                          </div>
                          <p className="log-details">{log.details}</p>
                          <span className="log-actor">Thực hiện bởi: <strong>{log.actor}</strong></span>
                        </div>
                      ))}

                      {auditLogs.filter((l) => l.reportCode === selected.code).length === 0 && (
                        <p style={{ color: '#64748B', textAlign: 'center', padding: '1.5rem' }}>
                          Chưa có vết audit log riêng cho phản ánh này.
                        </p>
                      )}
                    </div>
                  )}
                </div>

                <div className="page-alert page-alert--info" style={{ margin: '1.25rem' }}>
                  ℹ️ Mọi thao tác phê duyệt, phân công và xử lý SLA được ghi vết tự động trong Hệ thống Audit Log và thông báo tới người dân.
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
