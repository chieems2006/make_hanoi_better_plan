import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { REPORT_STATUS_META, REPORT_STATUSES } from '@/constants/report-status';
import { ROUTES } from '@/constants/routes';
import type { ReportStatus } from '@/types/report.types';
import '../pages.css';

type MyReportsTab = 'created' | 'following';

interface MyReportPreview {
  id: string;
  code: string;
  title: string;
  category: string;
  categoryColor: string;
  ward: string;
  status: ReportStatus;
  updatedAt: string;
  interestCount: number;
  tab: MyReportsTab;
  image: string;
}

const demoReports: MyReportPreview[] = [
  { id: 'report-nguyen-trai', code: 'HN-2026-00124', title: 'Điểm ngập sâu sau mưa tại Nguyễn Trãi', category: 'Thoát nước', categoryColor: '#357CA5', ward: 'Thanh Xuân', status: 'in_progress', updatedAt: '2026-07-28T08:15:00+07:00', interestCount: 67, tab: 'created', image: '/report-images/drainage.svg' },
  { id: 'report-order', code: 'HN-2026-00111', title: 'Vật dụng lấn chiếm lối đi bộ', category: 'Trật tự đô thị', categoryColor: '#A62B34', ward: 'Hà Đông', status: 'rework', updatedAt: '2026-07-28T12:25:00+07:00', interestCount: 18, tab: 'created', image: '/report-images/order.svg' },
  { id: 'report-via-he', code: 'HN-2026-00118', title: 'Vỉa hè bong gạch gần trường học', category: 'Đường, vỉa hè', categoryColor: '#D97736', ward: 'Ba Đình', status: 'accepted', updatedAt: '2026-07-27T14:30:00+07:00', interestCount: 24, tab: 'following', image: '/report-images/roads.svg' },
  { id: 'report-light', code: 'HN-2026-00129', title: 'Đèn đường không hoạt động', category: 'Chiếu sáng', categoryColor: '#B77900', ward: 'Ba Đình', status: 'pending_confirmation', updatedAt: '2026-07-30T20:00:00+07:00', interestCount: 8, tab: 'following', image: '/report-images/lighting.svg' },
];

const formatDate = (value: string) => new Intl.DateTimeFormat('vi-VN', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Bangkok' }).format(new Date(value));

export function MyReportsPage() {
  const [tab, setTab] = useState<MyReportsTab>('created');
  const [status, setStatus] = useState<ReportStatus | 'all'>('all');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => demoReports.filter((report) =>
    report.tab === tab
    && (status === 'all' || report.status === status)
    && `${report.code} ${report.title} ${report.ward}`.toLocaleLowerCase('vi-VN').includes(query.trim().toLocaleLowerCase('vi-VN')),
  ), [query, status, tab]);

  return (
    <main className="portal-page portal-page--soft">
      <header className="portal-header">
        <Link className="portal-brand" to={ROUTES.HOME}><span>HN</span><strong>Make HN Better</strong></Link>
        <div><p className="eyebrow">Khu vực người dân</p><h1>Phản ánh của tôi</h1></div>
        <Link className="button-link button-link--primary" to={ROUTES.CREATE_REPORT}>＋ Tạo phản ánh</Link>
      </header>

      <section className="portal-content">
        <div className="page-tabs" role="tablist" aria-label="Nhóm phản ánh">
          <button role="tab" aria-selected={tab === 'created'} className={tab === 'created' ? 'is-active' : ''} onClick={() => setTab('created')}>Đã tạo <span>{demoReports.filter((item) => item.tab === 'created').length}</span></button>
          <button role="tab" aria-selected={tab === 'following'} className={tab === 'following' ? 'is-active' : ''} onClick={() => setTab('following')}>Đang quan tâm <span>{demoReports.filter((item) => item.tab === 'following').length}</span></button>
        </div>

        <div className="filter-bar">
          <label className="search-field"><span aria-hidden="true">⌕</span><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Tìm mã, tiêu đề hoặc phường" /></label>
          <label><span className="sr-only">Lọc trạng thái</span><select value={status} onChange={(e) => setStatus(e.target.value as ReportStatus | 'all')}><option value="all">Tất cả trạng thái</option>{REPORT_STATUSES.map((item) => <option key={item} value={item}>{REPORT_STATUS_META[item].label}</option>)}</select></label>
          <Button variant="ghost" onClick={() => { setStatus('all'); setQuery(''); }}>Xóa lọc</Button>
        </div>

        <div className="demo-callout">Dữ liệu trong trang này là preview UI. Khi có nhánh services, thay bằng GET /reports/my với tab, filter và phân trang.</div>

        {filtered.length ? (
          <div className="report-card-list">
            {filtered.map((report) => (
              <article className="report-list-card" key={report.id}>
                <img src={report.image} alt="" />
                <div className="report-list-card__body">
                  <div className="report-list-card__meta"><span className="category-label"><i style={{ background: report.categoryColor }} />{report.category}</span><span>{report.ward}</span><span>{formatDate(report.updatedAt)}</span></div>
                  <h2>{report.title}</h2>
                  <p>{report.code} · {report.interestCount} người đồng quan điểm</p>
                  <div className="report-list-card__actions"><span className={`status-pill status-pill--${report.status}`}>{REPORT_STATUS_META[report.status].label}</span><Link to={`${ROUTES.HOME}?reportId=${report.id}`}>Mở Story Sheet →</Link></div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="empty-panel"><strong>Không có phản ánh phù hợp</strong><p>Thử xóa bộ lọc hoặc tạo phản ánh mới.</p><Link className="button-link button-link--primary" to={ROUTES.CREATE_REPORT}>Tạo phản ánh</Link></div>
        )}

        <nav className="pagination" aria-label="Phân trang"><button disabled>←</button><button className="is-active" aria-current="page">1</button><button disabled>→</button></nav>
      </section>
    </main>
  );
}
