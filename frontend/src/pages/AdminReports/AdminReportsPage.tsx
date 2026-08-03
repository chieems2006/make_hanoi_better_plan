import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { REPORT_PRIORITY_META, REPORT_PRIORITIES } from '@/constants/report-priority';
import { REPORT_STATUS_META, REPORT_STATUSES } from '@/constants/report-status';
import { ROUTES } from '@/constants/routes';
import type { ReportPriority, ReportStatus } from '@/types/report.types';
import '../pages.css';

interface AdminReport {
  id: string;
  code: string;
  title: string;
  address: string;
  ward: string;
  category: string;
  status: ReportStatus;
  priority: ReportPriority;
  interestCount: number;
  version: number;
  image: string;
  submittedAt: string;
}

const queue: AdminReport[] = [
  { id: 'admin-1', code: 'HN-2026-00137', title: 'Ổ gà lớn tại nút giao Láng Hạ', address: 'Nút giao Láng Hạ - Thái Hà', ward: 'Ba Đình', category: 'Đường, vỉa hè', status: 'new', priority: 'urgent', interestCount: 36, version: 1, image: '/report-images/roads.svg', submittedAt: '2026-07-31T08:10:00+07:00' },
  { id: 'admin-2', code: 'HN-2026-00135', title: 'Rác tồn đọng cạnh điểm tập kết', address: 'Phố Hàng Bài', ward: 'Hoàn Kiếm', category: 'Vệ sinh', status: 'new', priority: 'medium', interestCount: 12, version: 1, image: '/report-images/sanitation.svg', submittedAt: '2026-07-31T09:15:00+07:00' },
  { id: 'admin-3', code: 'HN-2026-00124', title: 'Điểm ngập sâu sau mưa tại Nguyễn Trãi', address: 'Ngõ 477 Nguyễn Trãi', ward: 'Thanh Xuân', category: 'Thoát nước', status: 'in_progress', priority: 'high', interestCount: 67, version: 4, image: '/report-images/drainage.svg', submittedAt: '2026-07-27T10:20:00+07:00' },
];

const formatDate = (value: string) => new Intl.DateTimeFormat('vi-VN', { dateStyle: 'short', timeStyle: 'short', timeZone: 'Asia/Bangkok' }).format(new Date(value));

export function AdminReportsPage() {
  const [selectedId, setSelectedId] = useState(queue[0]?.id ?? '');
  const [status, setStatus] = useState<ReportStatus | 'all'>('new');
  const [priority, setPriority] = useState<ReportPriority | 'all'>('all');
  const [ward, setWard] = useState('all');
  const [decision, setDecision] = useState<'accept' | 'reject' | 'duplicate'>('accept');
  const [reason, setReason] = useState('');
  const [assignedTo, setAssignedTo] = useState('');

  const filtered = useMemo(() => queue.filter((report) =>
    (status === 'all' || report.status === status)
    && (priority === 'all' || report.priority === priority)
    && (ward === 'all' || report.ward === ward),
  ), [priority, status, ward]);
  const selected = queue.find((report) => report.id === selectedId) ?? null;

  return (
    <main className="portal-page portal-page--soft">
      <header className="portal-header">
        <Link className="portal-brand" to={ROUTES.HOME}><span>HN</span><strong>Make HN Better</strong></Link>
        <div><p className="eyebrow">Trung tâm điều hành</p><h1>Tiếp nhận và phân công</h1></div>
        <nav className="header-nav"><Link to={ROUTES.ADMIN_DASHBOARD}>Dashboard</Link><Link to={ROUTES.HOME}>Bản đồ</Link></nav>
      </header>

      <section className="portal-content portal-content--fluid">
        <div className="filter-bar">
          <select value={status} onChange={(e) => setStatus(e.target.value as ReportStatus | 'all')} aria-label="Trạng thái"><option value="all">Tất cả trạng thái</option>{REPORT_STATUSES.map((item) => <option key={item} value={item}>{REPORT_STATUS_META[item].label}</option>)}</select>
          <select value={priority} onChange={(e) => setPriority(e.target.value as ReportPriority | 'all')} aria-label="Mức ưu tiên"><option value="all">Tất cả ưu tiên</option>{REPORT_PRIORITIES.map((item) => <option key={item} value={item}>{REPORT_PRIORITY_META[item].label}</option>)}</select>
          <select value={ward} onChange={(e) => setWard(e.target.value)} aria-label="Phường"><option value="all">Tất cả phường</option>{['Hoàn Kiếm', 'Ba Đình', 'Cầu Giấy', 'Thanh Xuân', 'Hà Đông'].map((item) => <option key={item}>{item}</option>)}</select>
          <Button variant="ghost" onClick={() => { setStatus('all'); setPriority('all'); setWard('all'); }}>Xóa lọc</Button>
        </div>

        <div className="demo-callout">Preview UI: thao tác triage/assignment phải gửi version và dùng allowedActions; backend là nơi quyết định quyền và máy trạng thái.</div>

        <div className="admin-workspace">
          <section className="admin-queue" aria-label="Hàng đợi phản ánh">
            <header><strong>{filtered.length} phản ánh</strong><small>Sắp xếp mới nhất</small></header>
            {filtered.map((report) => <button key={report.id} className={`admin-report-row ${selectedId === report.id ? 'is-selected' : ''}`} onClick={() => setSelectedId(report.id)}><img src={report.image} alt="" /><span><small>{report.code} · {formatDate(report.submittedAt)}</small><strong>{report.title}</strong><em>{report.ward} · {report.category}</em><span className="row-badges"><i className={`status-pill status-pill--${report.status}`}>{REPORT_STATUS_META[report.status].shortLabel}</i><i className={`priority-label priority-label--${report.priority}`}>{REPORT_PRIORITY_META[report.priority].label}</i></span></span></button>)}
          </section>

          <section className="admin-detail" aria-live="polite">
            {selected ? (
              <>
                <div className="detail-hero"><img src={selected.image} alt={`Ảnh hiện trạng ${selected.title}`} /><div><span className={`status-pill status-pill--${selected.status}`}>{REPORT_STATUS_META[selected.status].label}</span><h2>{selected.title}</h2><p>{selected.code} · version {selected.version}</p></div></div>
                <dl className="detail-facts"><div><dt>Địa chỉ</dt><dd>{selected.address}</dd></div><div><dt>Phường</dt><dd>{selected.ward}</dd></div><div><dt>Danh mục</dt><dd>{selected.category}</dd></div><div><dt>Đồng quan điểm</dt><dd>{selected.interestCount}</dd></div></dl>

                {selected.status === 'new' ? (
                  <section className="decision-panel" aria-labelledby="triage-title">
                    <h3 id="triage-title">Quyết định tiếp nhận</h3>
                    <div className="segmented-control segmented-control--three">{(['accept', 'reject', 'duplicate'] as const).map((item) => <label key={item}><input type="radio" name="decision" checked={decision === item} onChange={() => setDecision(item)} /><span>{item === 'accept' ? 'Tiếp nhận' : item === 'reject' ? 'Từ chối' : 'Đánh dấu trùng'}</span></label>)}</div>
                    <div className="form-grid form-grid--two">
                      <label className="field"><span>Danh mục chuẩn hóa</span><select defaultValue={selected.category}><option>{selected.category}</option><option>Đường, vỉa hè</option><option>Thoát nước</option></select></label>
                      <label className="field"><span>Mức ưu tiên</span><select defaultValue={selected.priority}>{REPORT_PRIORITIES.map((item) => <option key={item} value={item}>{REPORT_PRIORITY_META[item].label}</option>)}</select></label>
                    </div>
                    {decision !== 'accept' ? <label className="field"><span>{decision === 'reject' ? 'Lý do từ chối *' : 'Mã phản ánh gốc và lý do *'}</span><textarea rows={3} value={reason} onChange={(e) => setReason(e.target.value)} /></label> : <label className="field"><span>Ghi chú tiếp nhận</span><textarea rows={3} value={reason} onChange={(e) => setReason(e.target.value)} /></label>}
                    <Button disabled={decision !== 'accept' && !reason.trim()}>Lưu quyết định</Button>
                  </section>
                ) : (
                  <section className="decision-panel" aria-labelledby="assign-title">
                    <h3 id="assign-title">Phân công hiện hành</h3>
                    <div className="form-grid form-grid--two"><label className="field"><span>Đơn vị xử lý</span><select defaultValue="urban"><option value="urban">Đội quản lý đô thị</option><option value="drainage">Đơn vị thoát nước</option></select></label><label className="field"><span>Nhân viên phụ trách</span><select value={assignedTo} onChange={(e) => setAssignedTo(e.target.value)}><option value="">Chọn nhân viên</option><option value="staff-a">Nguyễn Minh A · 4 nhiệm vụ mở</option><option value="staff-b">Trần Thu B · 2 nhiệm vụ mở</option></select></label></div>
                    <label className="field"><span>Hạn xử lý</span><input type="datetime-local" defaultValue="2026-08-02T17:00" /></label>
                    <Button disabled={!assignedTo}>Phân công</Button>
                  </section>
                )}
                <div className="page-alert page-alert--info">Mỗi quyết định phải tạo status history và audit log. Xung đột version trả 409 để tải dữ liệu mới nhất.</div>
              </>
            ) : <div className="empty-panel"><strong>Chọn một phản ánh</strong></div>}
          </section>
        </div>
      </section>
    </main>
  );
}
