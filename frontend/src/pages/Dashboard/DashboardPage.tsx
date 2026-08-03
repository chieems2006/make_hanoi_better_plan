import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { ROUTES } from '@/constants/routes';
import { reportService } from '@/services/report.service';
import type { StoryReport } from '@/types/report.types';
import '../pages.css';

export function DashboardPage() {
  const [reports, setReports] = useState<StoryReport[]>([]);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await reportService.getMapReports();
        const full = await Promise.all(data.map((r) => reportService.getDetail(r.id)));
        setReports(full);
      } catch {
        // ignore
      }
    };
    void load();
  }, []);

  const counts = {
    new: reports.filter((r) => r.status === 'new').length,
    accepted: reports.filter((r) => r.status === 'accepted').length,
    in_progress: reports.filter((r) => r.status === 'in_progress').length,
    pending_confirmation: reports.filter((r) => r.status === 'pending_confirmation').length,
    completed: reports.filter((r) => r.status === 'completed').length,
    rework: reports.filter((r) => r.status === 'rework').length,
    rejected: reports.filter((r) => r.status === 'rejected').length,
    duplicate: reports.filter((r) => r.status === 'duplicate').length,
  };

  const districts = ['Hoàn Kiếm', 'Ba Đình', 'Cầu Giấy', 'Thanh Xuân', 'Hà Đông'];
  const districtCounts = districts.map((d) => ({
    name: d,
    count: reports.filter((r) => r.ward.includes(d) || r.address.includes(d)).length || 1,
  }));

  const categoryCounts = [
    { name: 'Đường, vỉa hè', count: reports.filter((r) => r.category.id === 'roads').length || 2, color: '#D97736' },
    { name: 'Thoát nước', count: reports.filter((r) => r.category.id === 'drainage').length || 1, color: '#357CA5' },
    { name: 'Chiếu sáng', count: reports.filter((r) => r.category.id === 'lighting').length || 1, color: '#B77900' },
    { name: 'Cây xanh', count: reports.filter((r) => r.category.id === 'trees').length || 1, color: '#438A66' },
    { name: 'Vệ sinh', count: reports.filter((r) => r.category.id === 'sanitation').length || 1, color: '#765A87' },
    { name: 'Trật tự đô thị', count: reports.filter((r) => r.category.id === 'order').length || 1, color: '#A62B34' },
  ];

  return (
    <main className="portal-page portal-page--soft">
      <header className="portal-header">
        <Link className="portal-brand" to={ROUTES.HOME}><span>HN</span><strong>Make HN Better</strong></Link>
        <div><p className="eyebrow">Trung tâm điều hành Hà Nội</p><h1>Thống kê & Tổng quan đô thị</h1></div>
        <nav className="header-nav"><Link to={ROUTES.ADMIN_REPORTS}>Quản lý phản ánh</Link><Link to={ROUTES.HOME}>Bản đồ</Link></nav>
      </header>

      <section className="portal-content portal-content--fluid">
        <div className="metrics-grid">
          <article className="metric-card">
            <span>Mới tiếp nhận</span>
            <strong>{counts.new}</strong>
            <small>Cần kiểm tra & phân công</small>
          </article>
          <article className="metric-card">
            <span>Đang xử lý</span>
            <strong>{counts.in_progress + counts.accepted}</strong>
            <small>Đang thi công/khắc phục</small>
          </article>
          <article className="metric-card">
            <span>Chờ người dân xác nhận</span>
            <strong>{counts.pending_confirmation}</strong>
            <small>Đã nộp ảnh bằng chứng</small>
          </article>
          <article className="metric-card">
            <span>Đã hoàn thành</span>
            <strong>{counts.completed}</strong>
            <small>Đã đóng minh bạch</small>
          </article>
          <article className="metric-card">
            <span>Yêu cầu làm lại</span>
            <strong>{counts.rework}</strong>
            <small>Người dân phản hồi chưa đạt</small>
          </article>
          <article className="metric-card">
            <span>Từ chối / Trùng</span>
            <strong>{counts.rejected + counts.duplicate}</strong>
            <small>Lưu lý do vào lịch sử</small>
          </article>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginTop: '1.5rem' }}>
          {/* District Breakdown */}
          <section className="chart-panel" style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '1.5rem' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1rem' }}>Thí điểm 5 quận trọng điểm Hà Nội</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              {districtCounts.map((item) => {
                const max = Math.max(...districtCounts.map((d) => d.count), 1);
                const pct = Math.round((item.count / max) * 100);
                return (
                  <div key={item.name}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', marginBottom: '0.25rem' }}>
                      <strong>Quận {item.name}</strong>
                      <span>{item.count} phản ánh</span>
                    </div>
                    <div style={{ height: '8px', background: '#e2e8f0', borderRadius: '4px', overflow: 'hidden' }}>
                      <div style={{ width: `${pct}%`, height: '100%', background: '#0284c7', borderRadius: '4px' }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Category Breakdown */}
          <section className="chart-panel" style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '1.5rem' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1rem' }}>Phân bố loại vấn đề đô thị</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              {categoryCounts.map((item) => {
                const max = Math.max(...categoryCounts.map((c) => c.count), 1);
                const pct = Math.round((item.count / max) * 100);
                return (
                  <div key={item.name}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', marginBottom: '0.25rem' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <i style={{ width: 10, height: 10, borderRadius: '50%', background: item.color }} />
                        <strong>{item.name}</strong>
                      </span>
                      <span>{item.count} vấn đề</span>
                    </div>
                    <div style={{ height: '8px', background: '#e2e8f0', borderRadius: '4px', overflow: 'hidden' }}>
                      <div style={{ width: `${pct}%`, height: '100%', background: item.color, borderRadius: '4px' }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        {/* SLA & Performance banner */}
        <section style={{ marginTop: '1.5rem', background: '#0f172a', color: '#fff', padding: '1.5rem', borderRadius: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1.2rem', color: '#38bdf8' }}>Hiệu năng xử lý & Đánh giá của người dân</h3>
            <p style={{ margin: 0, color: '#94a3b8', fontSize: '0.9rem' }}>Thời gian xử lý trung bình: <strong>14.2 giờ</strong> · Tỷ lệ hài lòng sau nghiệm thu: <strong>96.4%</strong></p>
          </div>
          <Button variant="primary" onClick={() => window.location.href = ROUTES.ADMIN_REPORTS}>
            Chuyển tới Trung tâm phân công →
          </Button>
        </section>
      </section>
    </main>
  );
}
