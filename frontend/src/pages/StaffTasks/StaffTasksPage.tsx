import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { REPORT_PRIORITY_META } from '@/constants/report-priority';
import { REPORT_STATUS_META } from '@/constants/report-status';
import { ROUTES } from '@/constants/routes';
import type { ReportPriority, ReportStatus } from '@/types/report.types';
import '../pages.css';

interface StaffTask {
  id: string;
  code: string;
  title: string;
  address: string;
  category: string;
  priority: ReportPriority;
  status: Extract<ReportStatus, 'accepted' | 'in_progress' | 'rework'>;
  dueAt: string;
  progress: number;
  image: string;
}

const tasks: StaffTask[] = [
  { id: 'task-1', code: 'HN-2026-00124', title: 'Điểm ngập sâu sau mưa tại Nguyễn Trãi', address: 'Ngõ 477 Nguyễn Trãi, Thanh Xuân', category: 'Thoát nước', priority: 'high', status: 'in_progress', dueAt: '2026-07-31T17:30:00+07:00', progress: 45, image: '/report-images/drainage.svg' },
  { id: 'task-2', code: 'HN-2026-00118', title: 'Vỉa hè bong gạch gần trường học', address: 'Phố Giảng Võ, Ba Đình', category: 'Đường, vỉa hè', priority: 'medium', status: 'accepted', dueAt: '2026-08-02T17:00:00+07:00', progress: 0, image: '/report-images/roads.svg' },
  { id: 'task-3', code: 'HN-2026-00111', title: 'Vật dụng lấn chiếm lối đi bộ', address: 'Đường Quang Trung, Hà Đông', category: 'Trật tự đô thị', priority: 'urgent', status: 'rework', dueAt: '2026-07-30T15:00:00+07:00', progress: 65, image: '/report-images/order.svg' },
];

const formatDate = (value: string) => new Intl.DateTimeFormat('vi-VN', { dateStyle: 'short', timeStyle: 'short', timeZone: 'Asia/Bangkok' }).format(new Date(value));

export function StaffTasksPage() {
  const [selectedId, setSelectedId] = useState(tasks[0]?.id ?? '');
  const [statusFilter, setStatusFilter] = useState<'all' | StaffTask['status']>('all');
  const [dueFilter, setDueFilter] = useState<'all' | 'overdue' | 'today' | 'upcoming'>('all');
  const selected = tasks.find((task) => task.id === selectedId) ?? null;

  const filtered = useMemo(() => tasks.filter((task) => {
    const now = new Date('2026-07-31T16:11:00+07:00').getTime();
    const due = new Date(task.dueAt).getTime();
    const statusMatches = statusFilter === 'all' || task.status === statusFilter;
    const dueMatches = dueFilter === 'all'
      || (dueFilter === 'overdue' && due < now)
      || (dueFilter === 'today' && new Date(task.dueAt).toDateString() === new Date(now).toDateString())
      || (dueFilter === 'upcoming' && due > now);
    return statusMatches && dueMatches;
  }), [dueFilter, statusFilter]);

  return (
    <main className="portal-page portal-page--soft">
      <header className="portal-header">
        <Link className="portal-brand" to={ROUTES.HOME}><span>HN</span><strong>Make HN Better</strong></Link>
        <div><p className="eyebrow">Khu vực nhân viên</p><h1>Nhiệm vụ được giao</h1></div>
        <Link className="button-link" to={ROUTES.HOME}>Xem bản đồ công khai</Link>
      </header>

      <section className="portal-content portal-content--wide">
        <div className="metric-strip">
          <article><span>Đang mở</span><strong>{tasks.length}</strong></article>
          <article><span>Quá hạn</span><strong>{tasks.filter((task) => new Date(task.dueAt) < new Date('2026-07-31T16:11:00+07:00')).length}</strong></article>
          <article><span>Đang xử lý</span><strong>{tasks.filter((task) => task.status === 'in_progress').length}</strong></article>
          <article><span>Yêu cầu lại</span><strong>{tasks.filter((task) => task.status === 'rework').length}</strong></article>
        </div>

        <div className="filter-bar">
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)} aria-label="Lọc trạng thái"><option value="all">Tất cả trạng thái</option><option value="accepted">Đã tiếp nhận</option><option value="in_progress">Đang xử lý</option><option value="rework">Xử lý lại</option></select>
          <select value={dueFilter} onChange={(e) => setDueFilter(e.target.value as typeof dueFilter)} aria-label="Lọc hạn xử lý"><option value="all">Tất cả hạn</option><option value="overdue">Quá hạn</option><option value="today">Hôm nay</option><option value="upcoming">Sắp tới</option></select>
          <Button variant="ghost" onClick={() => { setStatusFilter('all'); setDueFilter('all'); }}>Xóa lọc</Button>
        </div>

        <div className="demo-callout">Preview UI: thay danh sách này bằng GET /staff/reports; backend phải lọc theo assignedTo hoặc chính sách đơn vị.</div>

        <div className="split-workspace">
          <section className="task-list-panel" aria-label="Danh sách nhiệm vụ">
            {filtered.map((task) => {
              const overdue = new Date(task.dueAt) < new Date('2026-07-31T16:11:00+07:00');
              return (
                <button key={task.id} className={`task-card ${selectedId === task.id ? 'is-selected' : ''}`} onClick={() => setSelectedId(task.id)}>
                  <img src={task.image} alt="" />
                  <span className="task-card__content">
                    <span className="task-card__top"><small>{task.code}</small><i className={`priority-dot priority-dot--${task.priority}`} title={REPORT_PRIORITY_META[task.priority].label} /></span>
                    <strong>{task.title}</strong><small>{task.address}</small>
                    <span className="task-card__bottom"><em className={`status-pill status-pill--${task.status}`}>{REPORT_STATUS_META[task.status].label}</em><em className={overdue ? 'due-text due-text--late' : 'due-text'}>{overdue ? 'Quá hạn' : 'Hạn'} {formatDate(task.dueAt)}</em></span>
                  </span>
                </button>
              );
            })}
          </section>

          <section className="task-detail-panel" aria-live="polite">
            {selected ? (
              <>
                <div className="detail-hero"><img src={selected.image} alt={`Ảnh hiện trạng ${selected.title}`} /><div><span className={`status-pill status-pill--${selected.status}`}>{REPORT_STATUS_META[selected.status].label}</span><h2>{selected.title}</h2><p>{selected.code} · {selected.category}</p></div></div>
                <dl className="detail-facts"><div><dt>Địa chỉ</dt><dd>{selected.address}</dd></div><div><dt>Mức ưu tiên</dt><dd>{REPORT_PRIORITY_META[selected.priority].label}</dd></div><div><dt>Hạn xử lý</dt><dd>{formatDate(selected.dueAt)}</dd></div><div><dt>Tiến độ</dt><dd>{selected.progress}%</dd></div></dl>
                <div className="progress-bar" aria-label={`Tiến độ ${selected.progress}%`}><span style={{ width: `${selected.progress}%` }} /></div>
                <div className="action-stack">
                  {selected.status === 'accepted' || selected.status === 'rework' ? <Button>Bắt đầu xử lý</Button> : null}
                  <Button variant="secondary">Cập nhật tiến độ</Button>
                  <Button variant="neutral" disabled={selected.status !== 'in_progress'}>Gửi kết quả và ảnh sau</Button>
                </div>
                <div className="page-alert page-alert--info">Các nút phải gửi version hiện tại; backend trả 409 khi ticket đã đổi hoặc tái phân công.</div>
              </>
            ) : <div className="empty-panel"><strong>Chọn một nhiệm vụ</strong></div>}
          </section>
        </div>
      </section>
    </main>
  );
}
