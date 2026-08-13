import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { LogoMark } from '@/components/common/LogoMark';
import { Button } from '@/components/ui/Button';
import { REPORT_STATUS_META, REPORT_STATUSES } from '@/constants/report-status';
import { ROUTES } from '@/constants/routes';
import { useAuth } from '@/hooks/useAuth';
import { getSynchronizedUserReports } from '@/services/mock/map.mock';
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

const demoReports: MyReportPreview[] = getSynchronizedUserReports() as MyReportPreview[];


const formatDate = (value: string) => new Intl.DateTimeFormat('vi-VN', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Bangkok' }).format(new Date(value));

export function MyReportsPage() {
  const { user, logout } = useAuth();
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
        <Link className="portal-brand" to={ROUTES.HOME}>
          <LogoMark />
          <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.15 }}>
            <strong style={{ color: '#0f172a', fontSize: '1.05rem', fontWeight: 800 }}>HANOI GUARD</strong>
            <small style={{ color: '#059669', fontSize: '0.68rem', fontWeight: 700 }}>Make Ha Noi Better</small>
          </div>
        </Link>
        <div><p className="eyebrow">Khu vực người dân</p><h1>Phản ánh của tôi</h1></div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <Link className="button-link button-link--primary" to={ROUTES.CREATE_REPORT}>＋ Tạo phản ánh</Link>
          {user ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', background: '#334155', padding: '0.25rem 0.6rem', borderRadius: '0.4rem', border: '1px solid #475569' }}>
              <span style={{ fontSize: '0.78rem', fontWeight: 600, color: '#F1F5F9' }}>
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
                  cursor: 'pointer'
                }}
                title="Đăng xuất để đổi tài khoản"
              >
                🚪 Đăng xuất
              </button>
            </div>
          ) : null}
        </div>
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
                  <h2><Link to={`/reports/${report.id}`}>{report.title}</Link></h2>
                  <p>{report.code} · {report.interestCount} người đồng quan điểm</p>
                  <div className="report-list-card__actions">
                    <span className={`status-pill status-pill--${report.status}`}>{REPORT_STATUS_META[report.status].label}</span>
                    <div className="card-btn-group">
                      <Link className="button-link button-link--outline button-link--sm" to={`${ROUTES.HOME}?reportId=${report.id}`}>Bản đồ</Link>
                      <Link className="button-link button-link--primary button-link--sm" to={`/reports/${report.id}`}>Xem chi tiết →</Link>
                    </div>
                  </div>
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
