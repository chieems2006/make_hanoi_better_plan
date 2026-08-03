import type { CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { ROUTES } from '@/constants/routes';
import '../pages.css';

const trend = [12, 18, 14, 24, 21, 29, 26];
const maxTrend = Math.max(...trend);

export function DashboardPage() {
  return (
    <main className="portal-page portal-page--soft">
      <header className="portal-header">
        <Link className="portal-brand" to={ROUTES.HOME}><span>HN</span><strong>Make HN Better</strong></Link>
        <div><p className="eyebrow">Trung tâm điều hành</p><h1>Dashboard tổng quan</h1></div>
        <nav className="header-nav"><Link to={ROUTES.ADMIN_REPORTS}>Điều hành phản ánh</Link><Link to={ROUTES.HOME}>Bản đồ công khai</Link></nav>
      </header>

      <section className="portal-content portal-content--wide">
        <div className="filter-bar dashboard-filter"><label>Từ ngày<input type="date" defaultValue="2026-07-25" /></label><label>Đến ngày<input type="date" defaultValue="2026-07-31" /></label><label>Phường<select defaultValue="all"><option value="all">Tất cả phường</option><option>Hoàn Kiếm</option><option>Ba Đình</option><option>Cầu Giấy</option><option>Thanh Xuân</option><option>Hà Đông</option></select></label><label>Danh mục<select defaultValue="all"><option value="all">Tất cả danh mục</option><option>Thoát nước</option><option>Đường, vỉa hè</option></select></label></div>

        <div className="demo-callout">Preview UI: khi tích hợp, toàn bộ KPI, series và bảng quá hạn phải dùng cùng phạm vi lọc từ GET /admin/dashboard.</div>

        <div className="dashboard-kpis">
          <article><span>Phản ánh mới</span><strong>42</strong><small>+8 so với kỳ trước</small></article>
          <article><span>Đang xử lý</span><strong>68</strong><small>14 ticket ưu tiên cao</small></article>
          <article className="kpi-warning"><span>Quá hạn SLA</span><strong>9</strong><small>13,2% ticket đang mở</small></article>
          <article><span>Hoàn thành</span><strong>126</strong><small>92% đúng SLA</small></article>
        </div>

        <div className="dashboard-grid">
          <article className="dashboard-card dashboard-card--wide">
            <header><div><p className="eyebrow">Xu hướng</p><h2>Phản ánh mới theo ngày</h2></div><span className="info-chip">7 ngày</span></header>
            <div className="bar-chart" role="img" aria-label="Biểu đồ phản ánh mới trong 7 ngày">
              {trend.map((value, index) => <div key={index}><span style={{ height: `${Math.max(12, (value / maxTrend) * 100)}%` }} title={`${value} phản ánh`} /><small>{25 + index}/7</small></div>)}
            </div>
          </article>

          <article className="dashboard-card">
            <header><div><p className="eyebrow">SLA</p><h2>Tỷ lệ đúng hạn</h2></div></header>
            <div className="donut" style={{ '--percent': '92%' } as CSSProperties}><strong>92%</strong><span>đúng SLA</span></div>
            <ul className="legend-list"><li><i className="legend-success" />Đúng hạn <strong>126</strong></li><li><i className="legend-danger" />Quá hạn <strong>9</strong></li></ul>
          </article>

          <article className="dashboard-card">
            <header><div><p className="eyebrow">Phân bố</p><h2>Theo danh mục</h2></div></header>
            <ul className="rank-list"><li><span><i style={{ background: '#D97736' }} />Đường, vỉa hè</span><strong>31%</strong></li><li><span><i style={{ background: '#357CA5' }} />Thoát nước</span><strong>24%</strong></li><li><span><i style={{ background: '#765A87' }} />Vệ sinh</span><strong>18%</strong></li><li><span><i style={{ background: '#438A66' }} />Cây xanh</span><strong>12%</strong></li></ul>
          </article>
        </div>

        <article className="dashboard-card page-section-gap">
          <header><div><p className="eyebrow">Cần chú ý</p><h2>Ticket quá hạn</h2></div><Link to={`${ROUTES.ADMIN_REPORTS}?sla=overdue`}>Xem toàn bộ →</Link></header>
          <div className="responsive-table"><table><thead><tr><th>Mã</th><th>Phản ánh</th><th>Phường</th><th>Phụ trách</th><th>Quá hạn</th><th /></tr></thead><tbody><tr><td>HN-2026-00111</td><td>Vật dụng lấn chiếm lối đi bộ</td><td>Hà Đông</td><td>Nguyễn Minh A</td><td><span className="due-text due-text--late">1 ngày 1 giờ</span></td><td><Link to={`${ROUTES.ADMIN_REPORTS}?reportId=report-order`}>Mở</Link></td></tr><tr><td>HN-2026-00098</td><td>Ổ gà lớn trên trục chính</td><td>Cầu Giấy</td><td>Trần Thu B</td><td><span className="due-text due-text--late">5 giờ</span></td><td><Link to={`${ROUTES.ADMIN_REPORTS}?reportId=report-road-hole`}>Mở</Link></td></tr></tbody></table></div>
        </article>
      </section>
    </main>
  );
}
