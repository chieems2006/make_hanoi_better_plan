import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { ReportAuditTimeline } from '@/components/report/ReportAuditTimeline';
import { REPORT_PRIORITY_META, REPORT_PRIORITIES } from '@/constants/report-priority';
import { REPORT_STATUS_META, REPORT_STATUSES } from '@/constants/report-status';
import { ROUTES } from '@/constants/routes';
import { adminService } from '@/services/admin.service';
import type { ReportPriority, ReportStatus, StoryReport } from '@/types/report.types';
import '../pages.css';

export function AdminReportsPage() {
  const [reports, setReports] = useState<StoryReport[]>([]);
  const [selectedId, setSelectedId] = useState<string>('');
  const [status, setStatus] = useState<ReportStatus | 'all'>('new');
  const [priority, setPriority] = useState<ReportPriority | 'all'>('all');
  const [ward, setWard] = useState('all');

  const [decision, setDecision] = useState<'accept' | 'reject' | 'duplicate'>('accept');
  const [reason, setReason] = useState('');
  const [selectedPriority, setSelectedPriority] = useState<ReportPriority>('high');
  const [assignedTo, setAssignedTo] = useState('staff-a');
  const [dueDate, setDueDate] = useState('2026-08-05T17:00');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [actionMessage, setActionMessage] = useState<string | null>(null);

  const loadData = async () => {
    try {
      const res = await adminService.listReports({ status, priority, wardId: ward });
      const fullList = await Promise.all(res.items.map((item) => adminService.getReport(item.id)));
      setReports(fullList);
      if (fullList.length && !selectedId) {
        setSelectedId(fullList[0].id);
      }
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    void loadData();
  }, [status, priority, ward]);

  const selectedReport = reports.find((r) => r.id === selectedId) || reports[0] || null;

  const formatDate = (value: string) => {
    try {
      return new Intl.DateTimeFormat('vi-VN', { dateStyle: 'short', timeStyle: 'short', timeZone: 'Asia/Bangkok' }).format(new Date(value));
    } catch {
      return value;
    }
  };

  const handleSaveDecision = async () => {
    if (!selectedReport) return;
    setIsSubmitting(true);
    setActionMessage(null);
    try {
      if (decision === 'accept') {
        await adminService.triage(selectedReport.id, {
          action: 'accept',
          priority: selectedPriority,
          note: reason || 'Phản ánh hợp lệ, đã duyệt tiếp nhận.',
          version: selectedReport.version,
        });
        await adminService.assign(selectedReport.id, {
          assignedToStaffId: assignedTo,
          dueAt: dueDate,
          version: selectedReport.version + 1,
        });
        setActionMessage('✅ Đã tiếp nhận và phân công nhân viên thành công!');
      } else if (decision === 'reject') {
        await adminService.triage(selectedReport.id, {
          action: 'reject',
          reason,
          version: selectedReport.version,
        });
        setActionMessage('🚫 Đã từ chối phản ánh.');
      } else if (decision === 'duplicate') {
        await adminService.triage(selectedReport.id, {
          action: 'duplicate',
          reason,
          version: selectedReport.version,
        });
        setActionMessage('🔗 Đã đánh dấu phản ánh trùng lặp.');
      }

      setReason('');
      await loadData();
    } catch (err) {
      setActionMessage(err instanceof Error ? err.message : 'Lỗi khi lưu quyết định.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="portal-page portal-page--soft">
      <header className="portal-header">
        <Link className="portal-brand" to={ROUTES.HOME}><span>HN</span><strong>Make HN Better</strong></Link>
        <div><p className="eyebrow">Trung tâm điều hành</p><h1>Tiếp nhận & Phân công</h1></div>
        <nav className="header-nav"><Link to={ROUTES.ADMIN_DASHBOARD}>Dashboard</Link><Link to={ROUTES.HOME}>Bản đồ công khai</Link></nav>
      </header>

      <section className="portal-content portal-content--fluid">
        <div className="filter-bar">
          <select value={status} onChange={(e) => setStatus(e.target.value as ReportStatus | 'all')} aria-label="Trạng thái"><option value="all">Tất cả trạng thái</option>{REPORT_STATUSES.map((item) => <option key={item} value={item}>{REPORT_STATUS_META[item].label}</option>)}</select>
          <select value={priority} onChange={(e) => setPriority(e.target.value as ReportPriority | 'all')} aria-label="Mức ưu tiên"><option value="all">Tất cả ưu tiên</option>{REPORT_PRIORITIES.map((item) => <option key={item} value={item}>{REPORT_PRIORITY_META[item].label}</option>)}</select>
          <select value={ward} onChange={(e) => setWard(e.target.value)} aria-label="Phường"><option value="all">Tất cả quận/phường</option>{['Hoàn Kiếm', 'Ba Đình', 'Cầu Giấy', 'Thanh Xuân', 'Hà Đông'].map((item) => <option key={item} value={item}>{item}</option>)}</select>
          <Button variant="ghost" onClick={() => { setStatus('all'); setPriority('all'); setWard('all'); }}>Xóa lọc</Button>
        </div>

        <div className="admin-workspace">
          <section className="admin-queue" aria-label="Hàng đợi phản ánh">
            <header><strong>{reports.length} phản ánh trong hàng đợi</strong><small>Sắp xếp mới nhất</small></header>
            {reports.map((report) => (
              <button
                key={report.id}
                type="button"
                className={`admin-report-row ${selectedReport?.id === report.id ? 'is-selected' : ''}`}
                onClick={() => setSelectedId(report.id)}
              >
                <img src={report.coverImage?.url || '/report-images/roads.svg'} alt="" />
                <span>
                  <small>{report.code} · {formatDate(report.updatedAt)}</small>
                  <strong>{report.title}</strong>
                  <em>{report.ward} · {report.category.name}</em>
                  <span className="row-badges">
                    <i className={`status-pill status-pill--${report.status}`}>{REPORT_STATUS_META[report.status].shortLabel}</i>
                    <i className={`priority-label priority-label--${report.priority}`}>{REPORT_PRIORITY_META[report.priority].label}</i>
                  </span>
                </span>
              </button>
            ))}
          </section>

          <section className="admin-detail" aria-live="polite">
            {selectedReport ? (
              <>
                <div className="detail-hero">
                  <img src={selectedReport.coverImage?.url || '/report-images/roads.svg'} alt={`Ảnh hiện trạng ${selectedReport.title}`} />
                  <div>
                    <span className={`status-pill status-pill--${selectedReport.status}`}>{REPORT_STATUS_META[selectedReport.status].label}</span>
                    <h2>{selectedReport.title}</h2>
                    <p>{selectedReport.code} · Phiên bản v{selectedReport.version}</p>
                  </div>
                </div>

                <dl className="detail-facts">
                  <div><dt>Địa chỉ</dt><dd>{selectedReport.address}</dd></div>
                  <div><dt>Khu vực</dt><dd>{selectedReport.ward}</dd></div>
                  <div><dt>Danh mục</dt><dd>{selectedReport.category.name}</dd></div>
                  <div><dt>Đồng quan điểm</dt><dd>{selectedReport.interestCount} người</dd></div>
                </dl>

                {actionMessage && <div className="page-alert page-alert--success" style={{ marginBottom: '1rem' }}>{actionMessage}</div>}

                {/* Triage / Decision Section */}
                <section className="decision-panel" aria-labelledby="triage-title">
                  <h3 id="triage-title">Quyết định tiếp nhận & Phân công</h3>
                  <div className="segmented-control segmented-control--three" style={{ marginBottom: '1rem' }}>
                    {(['accept', 'reject', 'duplicate'] as const).map((item) => (
                      <label key={item}>
                        <input type="radio" name="decision" checked={decision === item} onChange={() => setDecision(item)} />
                        <span>{item === 'accept' ? 'Tiếp nhận & Phân công' : item === 'reject' ? 'Từ chối' : 'Đánh dấu trùng'}</span>
                      </label>
                    ))}
                  </div>

                  {decision === 'accept' ? (
                    <>
                      <div className="form-grid form-grid--two">
                        <label className="field">
                          <span>Mức độ ưu tiên *</span>
                          <select value={selectedPriority} onChange={(e) => setSelectedPriority(e.target.value as ReportPriority)}>
                            {REPORT_PRIORITIES.map((p) => <option key={p} value={p}>{REPORT_PRIORITY_META[p].label}</option>)}
                          </select>
                        </label>
                        <label className="field">
                          <span>Nhân viên phụ trách *</span>
                          <select value={assignedTo} onChange={(e) => setAssignedTo(e.target.value)}>
                            <option value="staff-a">Nguyễn Minh A (Đội Hạ tầng)</option>
                            <option value="staff-b">Trần Thu B (Đội Vệ sinh đô thị)</option>
                            <option value="staff-c">Lê Hoàng C (Đội Chiếu sáng & Cây xanh)</option>
                          </select>
                        </label>
                      </div>
                      <label className="field">
                        <span>Hạn xử lý (Deadline)</span>
                        <input type="datetime-local" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
                      </label>
                      <label className="field">
                        <span>Ghi chú chỉ đạo tiếp nhận</span>
                        <textarea rows={2} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Yêu cầu nhân viên tiếp cận hiện trường và xử lý dứt điểm..." />
                      </label>
                    </>
                  ) : (
                    <label className="field">
                      <span>{decision === 'reject' ? 'Lý do từ chối phản ánh *' : 'Ghi rõ mã phản ánh gốc & lý do trùng *'}</span>
                      <textarea rows={3} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Nêu rõ lý do để lưu lịch sử minh bạch..." />
                    </label>
                  )}

                  <Button
                    type="button"
                    isLoading={isSubmitting}
                    disabled={decision !== 'accept' && !reason.trim()}
                    onClick={() => void handleSaveDecision()}
                  >
                    Lưu quyết định & Cập nhật
                  </Button>
                </section>

                <ReportAuditTimeline events={selectedReport.events} />
              </>
            ) : (
              <div className="empty-panel"><strong>Chọn một phản ánh trong hàng đợi</strong></div>
            )}
          </section>
        </div>
      </section>
    </main>
  );
}
