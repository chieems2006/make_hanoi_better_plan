import { useState, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { AdminHeader } from '@/components/layout/AdminHeader';
import { ROUTES } from '@/constants/routes';
import '../pages.css';

interface OverdueTicket {
  code: string;
  title: string;
  ward: string;
  district: string;
  assignedStaff: string;
  overdueTime: string;
  reportId: string;
}

const initialOverdueTickets: OverdueTicket[] = [
  {
    code: 'HN-2026-00111',
    title: 'Vật dụng lấn chiếm lối đi bộ và tràn rác thải',
    ward: 'Quang Trung',
    district: 'Hà Đông',
    assignedStaff: 'Nguyễn Văn B',
    overdueTime: '1 ngày 2 giờ',
    reportId: 'admin-2',
  },
  {
    code: 'HN-2026-00098',
    title: 'Ổ gà lớn trên trục chính ngã tư',
    ward: 'Trung Hòa',
    district: 'Cầu Giấy',
    assignedStaff: 'Trần Thu C',
    overdueTime: '5 giờ',
    reportId: 'admin-1',
  },
  {
    code: 'HN-2026-00085',
    title: 'Cột đèn chiếu sáng bị chập chờn gây tối ngõ',
    ward: 'Láng Hạ',
    district: 'Đống Đa',
    assignedStaff: 'Lê Hoàng D',
    overdueTime: '3 giờ',
    reportId: 'admin-3',
  },
];

export function DashboardPage() {
  const [timeRange, setTimeRange] = useState('7d');
  const [selectedWard, setSelectedWard] = useState('all');
  const [selectedCategory, setSelectedCategory] = useState('all');

  // Trend data based on filter
  const trendData = timeRange === '7d' 
    ? [14, 22, 18, 29, 25, 34, 30] 
    : [210, 245, 280, 310, 295, 340, 380];

  const maxTrend = Math.max(...trendData);

  return (
    <main className="portal-page portal-page--soft">
      {/* Header */}
      <AdminHeader activeTab="dashboard" />

      <section className="portal-content portal-content--wide">
        {/* Interactive Filters Bar */}
        <div className="filter-bar dashboard-filter" style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <label style={{ display: 'flex', flexDirection: 'column', fontSize: '0.8rem', fontWeight: 700, gap: '0.25rem' }}>
            Khoảng thời gian
            <select value={timeRange} onChange={(e) => setTimeRange(e.target.value)} className="staff-select">
              <option value="7d">7 ngày qua</option>
              <option value="30d">30 ngày qua</option>
              <option value="month">Tháng 8/2026</option>
            </select>
          </label>

          <label style={{ display: 'flex', flexDirection: 'column', fontSize: '0.8rem', fontWeight: 700, gap: '0.25rem' }}>
            Quận / Phường
            <select value={selectedWard} onChange={(e) => setSelectedWard(e.target.value)} className="staff-select">
              <option value="all">Tất cả khu vực</option>
              <option value="Hoàn Kiếm">Quận Hoàn Kiếm</option>
              <option value="Ba Đình">Quận Ba Đình</option>
              <option value="Đống Đa">Quận Đống Đa</option>
              <option value="Cầu Giấy">Quận Cầu Giấy</option>
              <option value="Thanh Xuân">Quận Thanh Xuân</option>
              <option value="Hà Đông">Quận Hà Đông</option>
            </select>
          </label>

          <label style={{ display: 'flex', flexDirection: 'column', fontSize: '0.8rem', fontWeight: 700, gap: '0.25rem' }}>
            Lĩnh vực hạ tầng
            <select value={selectedCategory} onChange={(e) => setSelectedCategory(e.target.value)} className="staff-select">
              <option value="all">Tất cả danh mục</option>
              <option value="Đường, vỉa hè">Đường, vỉa hè</option>
              <option value="Thoát nước">Thoát nước - Ngập lụt</option>
              <option value="Vệ sinh">Môi trường - Rác thải</option>
              <option value="Cây xanh">Cây xanh - Công viên</option>
              <option value="Chiếu sáng">Chiếu sáng công cộng</option>
            </select>
          </label>
        </div>

        {/* Dashboard KPIs matching Staff layout */}
        <div className="staff-metrics-strip">
          <div className="staff-metric-card staff-metric-card--total">
            <div className="metric-icon">📋</div>
            <div>
              <span>PHẢN ÁNH TIẾP NHẬN</span>
              <strong>{selectedWard === 'all' ? (timeRange === '7d' ? '182' : '1,450') : '42'}</strong>
            </div>
          </div>

          <div className="staff-metric-card staff-metric-card--progress">
            <div className="metric-icon">🚜</div>
            <div>
              <span>ĐANG XỬ LÝ THI CÔNG</span>
              <strong className="text-primary">{selectedWard === 'all' ? '68' : '14'}</strong>
            </div>
          </div>

          <div className="staff-metric-card staff-metric-card--rework">
            <div className="metric-icon">⚠️</div>
            <div>
              <span>CẢNH BÁO QUÁ HẠN SLA</span>
              <strong className="text-danger">{selectedWard === 'all' ? '3' : '1'}</strong>
            </div>
          </div>

          <div className="staff-metric-card staff-metric-card--done">
            <div className="metric-icon">✅</div>
            <div>
              <span>ĐÃ XỬ LÝ DỨT ĐIỂM</span>
              <strong className="text-success">{selectedWard === 'all' ? (timeRange === '7d' ? '165' : '1,380') : '38'}</strong>
            </div>
          </div>

          <div className="staff-metric-card staff-metric-card--offline">
            <div className="metric-icon">📡</div>
            <div>
              <span>TỶ LỆ ĐÚNG HẠN SLA</span>
              <strong className="text-success" style={{ fontSize: '1.25rem' }}>95.8%</strong>
            </div>
          </div>
        </div>

        {/* Main Dashboard Visual Grid */}
        <div className="dashboard-grid">
          {/* Trend Chart */}
          <article className="dashboard-card dashboard-card--wide">
            <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <p className="eyebrow">Xu hướng phát sinh</p>
                <h2>Phản ánh gửi về theo ngày</h2>
              </div>
              <span className="info-chip">{timeRange === '7d' ? '7 ngày qua' : '30 ngày qua'}</span>
            </header>
            <div className="bar-chart" role="img" aria-label="Biểu đồ phản ánh mới theo ngày">
              {trendData.map((value, index) => (
                <div key={index} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  <span
                    style={{ height: `${Math.max(15, (value / maxTrend) * 100)}%`, background: index === 5 ? '#dc2626' : '#1e3a2b' }}
                    title={`${value} phản ánh`}
                  />
                  <small>{index + 1}/08</small>
                </div>
              ))}
            </div>
          </article>

          {/* SLA Compliance Donut */}
          <article className="dashboard-card">
            <header>
              <div>
                <p className="eyebrow">Hiệu suất SLA</p>
                <h2>Tỷ lệ xử lý đúng hạn</h2>
              </div>
            </header>
            <div className="donut" style={{ '--percent': '95%' } as CSSProperties}>
              <strong>95%</strong>
              <span>đúng hạn</span>
            </div>
            <ul className="legend-list">
              <li><i className="legend-success" />Đúng hạn SLA <strong>165</strong></li>
              <li><i className="legend-danger" />Trễ hạn SLA <strong>3</strong></li>
            </ul>
          </article>

          {/* Category Breakdown */}
          <article className="dashboard-card">
            <header>
              <div>
                <p className="eyebrow">Cơ cấu lĩnh vực</p>
                <h2>Phân bố theo danh mục</h2>
              </div>
            </header>
            <ul className="rank-list">
              <li><span><i style={{ background: '#1e3a2b' }} />Đường, vỉa hè</span><strong>35%</strong></li>
              <li><span><i style={{ background: '#89b449' }} />Thoát nước</span><strong>28%</strong></li>
              <li><span><i style={{ background: '#d97706' }} />Rác thải - Vệ sinh</span><strong>18%</strong></li>
              <li><span><i style={{ background: '#0284c7' }} />Cây xanh</span><strong>12%</strong></li>
              <li><span><i style={{ background: '#64748b' }} />Chiếu sáng</span><strong>7%</strong></li>
            </ul>
          </article>
        </div>

        {/* Overdue Tickets Action Table */}
        <article className="dashboard-card page-section-gap" style={{ marginTop: '1.5rem' }}>
          <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <p className="eyebrow text-danger">⚠️ Cần chỉ đạo ngay</p>
              <h2>Danh sách Phản ánh Quá hạn SLA</h2>
            </div>
            <Link to={ROUTES.ADMIN_REPORTS} className="button-link button-link--primary button-link--sm">
              Xem toàn bộ điều hành →
            </Link>
          </header>

          <div className="responsive-table" style={{ marginTop: '1rem' }}>
            <table>
              <thead>
                <tr>
                  <th>Mã Ticket</th>
                  <th>Nội dung phản ánh</th>
                  <th>Khu vực</th>
                  <th>Cán bộ phụ trách</th>
                  <th>Thời gian trễ hạn</th>
                  <th>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {initialOverdueTickets.map((ticket) => (
                  <tr key={ticket.code}>
                    <td><strong className="log-code">{ticket.code}</strong></td>
                    <td><strong>{ticket.title}</strong></td>
                    <td>{ticket.ward}, {ticket.district}</td>
                    <td>👤 {ticket.assignedStaff}</td>
                    <td><span className="due-text due-text--late">⚠️ Trễ {ticket.overdueTime}</span></td>
                    <td>
                      <Link
                        to={ROUTES.ADMIN_REPORTS}
                        className="button-link button-link--sm"
                        style={{ padding: '0.25rem 0.6rem', fontSize: '0.78rem' }}
                      >
                        Tác nghiệp ↗
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </article>
      </section>
    </main>
  );
}
