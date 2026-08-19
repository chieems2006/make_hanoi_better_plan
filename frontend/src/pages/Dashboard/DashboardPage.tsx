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
  deadline: string;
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
    deadline: '19/08/2026 15:00',
    overdueTime: '1 ngày 2 giờ',
    reportId: 'admin-2',
  },
  {
    code: 'HN-2026-00098',
    title: 'Ổ gà lớn trên trục chính ngã tư',
    ward: 'Trung Hòa',
    district: 'Cầu Giấy',
    assignedStaff: 'Trần Thu C',
    deadline: '20/08/2026 12:00',
    overdueTime: '5 giờ',
    reportId: 'admin-1',
  },
  {
    code: 'HN-2026-00085',
    title: 'Cột đèn chiếu sáng bị chập chờn gây tối ngõ',
    ward: 'Láng Hạ',
    district: 'Đống Đa',
    assignedStaff: 'Lê Hoàng D',
    deadline: '20/08/2026 14:00',
    overdueTime: '3 giờ',
    reportId: 'admin-3',
  },
];

export function DashboardPage() {
  const [timeRange, setTimeRange] = useState('7d');
  const [selectedWard, setSelectedWard] = useState('all');
  const [selectedCategory, setSelectedCategory] = useState('all');

  // Trend data based on 20/08/2026
  const getTrendData = () => {
    switch (timeRange) {
      case 'today':
        return {
          labels: ['06:00', '08:00', '10:00', '12:00', '14:00', '16:00', '17:00 (Hiện tại)'],
          values: [3, 7, 12, 6, 9, 8, 4],
          badge: 'Hôm nay: 20/08/2026',
        };
      case '30d':
        return {
          labels: ['22/07', '27/07', '01/08', '06/08', '11/08', '16/08', '20/08 (Hôm nay)'],
          values: [195, 220, 248, 290, 275, 315, 342],
          badge: '30 ngày qua (22/07 – 20/08/2026)',
        };
      case 'month':
        return {
          labels: ['01-04/08', '05-08/08', '09-12/08', '13-16/08', '17-19/08', '20/08 (Hôm nay)'],
          values: [210, 245, 280, 310, 295, 110],
          badge: 'Tháng 8/2026 (01/08 – 20/08/2026)',
        };
      case '7d':
      default:
        return {
          labels: ['14/08', '15/08', '16/08', '17/08', '18/08', '19/08', '20/08 (Hôm nay)'],
          values: [24, 31, 28, 42, 36, 49, 38],
          badge: '7 ngày qua (14/08 – 20/08/2026)',
        };
    }
  };

  const currentTrend = getTrendData();
  const maxTrend = Math.max(...currentTrend.values);

  return (
    <main className="portal-page portal-page--soft">
      {/* Header */}
      <AdminHeader activeTab="dashboard" />

      <section className="portal-content portal-content--wide">
        {/* Real-time Status Banner for August 20, 2026 */}
        <div
          style={{
            background: 'linear-gradient(90deg, #1e3a2b 0%, #2d5a44 100%)',
            color: '#ffffff',
            padding: '0.75rem 1.25rem',
            borderRadius: '0.65rem',
            marginBottom: '1rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '0.75rem',
            boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            <span style={{ fontSize: '1.2rem' }}>📊</span>
            <div>
              <strong style={{ fontSize: '0.95rem', display: 'block', color: '#ffffff' }}>
                Báo cáo Tổng hợp &amp; Chỉ số Điều hành Đô thị Hà Nội
              </strong>
              <small style={{ color: '#a7f3d0', fontSize: '0.78rem' }}>
                Dữ liệu đồng bộ thời gian thực: <strong>Thứ Năm, 20/08/2026</strong> (Hà Nội, GMT+7)
              </small>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.35rem',
                background: 'rgba(167, 243, 208, 0.2)',
                color: '#a7f3d0',
                padding: '0.3rem 0.75rem',
                borderRadius: '1rem',
                fontSize: '0.78rem',
                fontWeight: 700,
                border: '1px solid rgba(167, 243, 208, 0.4)',
              }}
            >
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#34d399', display: 'inline-block' }} />
              Hôm nay 20/08 · Trực tuyến
            </span>
          </div>
        </div>

        {/* Interactive Filters Bar */}
        <div className="filter-bar dashboard-filter" style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <label style={{ display: 'flex', flexDirection: 'column', fontSize: '0.8rem', fontWeight: 700, gap: '0.25rem' }}>
            Khoảng thời gian
            <select value={timeRange} onChange={(e) => setTimeRange(e.target.value)} className="staff-select">
              <option value="7d">7 ngày qua (14/08 – 20/08/2026)</option>
              <option value="today">Hôm nay (20/08/2026)</option>
              <option value="30d">30 ngày qua (22/07 – 20/08/2026)</option>
              <option value="month">Tháng 8/2026 (01/08 – 20/08/2026)</option>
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
              <strong>{selectedWard === 'all' ? (timeRange === 'today' ? '38' : timeRange === '7d' ? '248' : '1,450') : '42'}</strong>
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
              <strong className="text-success">{selectedWard === 'all' ? (timeRange === 'today' ? '31' : timeRange === '7d' ? '214' : '1,380') : '38'}</strong>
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
            <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
              <div>
                <p className="eyebrow">Xu hướng phát sinh</p>
                <h2>Phản ánh gửi về theo thời gian</h2>
              </div>
              <span className="info-chip">{currentTrend.badge}</span>
            </header>
            <div className="bar-chart" role="img" aria-label="Biểu đồ phản ánh mới theo ngày">
              {currentTrend.values.map((value, index) => {
                const isLatest = index === currentTrend.values.length - 1;
                return (
                  <div key={index} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <span
                      style={{
                        height: `${Math.max(15, (value / maxTrend) * 100)}%`,
                        background: isLatest ? '#2563eb' : index === currentTrend.values.length - 2 ? '#dc2626' : '#1e3a2b',
                      }}
                      title={`${currentTrend.labels[index]}: ${value} phản ánh`}
                    />
                    <small style={{ fontWeight: isLatest ? 700 : 500, color: isLatest ? '#1e3a2b' : '#64748b' }}>
                      {currentTrend.labels[index]}
                    </small>
                  </div>
                );
              })}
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
              <li><i className="legend-success" />Đúng hạn SLA <strong>214</strong></li>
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
          <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
            <div>
              <p className="eyebrow text-danger">⚠️ Cần chỉ đạo ngay hôm nay (20/08/2026)</p>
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
                  <th>Hạn chót SLA</th>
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
                    <td><span style={{ fontSize: '0.82rem', color: '#64748b' }}>{ticket.deadline}</span></td>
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
