import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { ReportAuditTimeline } from '@/components/report/ReportAuditTimeline';
import { REPORT_STATUS_META, REPORT_STATUSES } from '@/constants/report-status';
import { ROUTES } from '@/constants/routes';
import { reportService } from '@/services/report.service';
import type { ReportStatus, StoryReport } from '@/types/report.types';
import '../pages.css';

type MyReportsTab = 'created' | 'following';

export function MyReportsPage() {
  const [tab, setTab] = useState<MyReportsTab>('created');
  const [status, setStatus] = useState<ReportStatus | 'all'>('all');
  const [query, setQuery] = useState('');
  const [reports, setReports] = useState<StoryReport[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedReport, setSelectedReport] = useState<StoryReport | null>(null);

  // Rework / Confirm dialog state
  const [isConfirming, setIsConfirming] = useState(false);
  const [reworkReason, setReworkReason] = useState('');
  const [showReworkInput, setShowReworkInput] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const loadReports = async () => {
    setIsLoading(true);
    try {
      const data = await reportService.getMapReports();
      // map MapBubbleDTO / StoryReport
      const fullList = await Promise.all(data.map((b) => reportService.getDetail(b.id)));
      setReports(fullList);
    } catch {
      // ignore
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void loadReports();
  }, []);

  const filtered = reports.filter((report) => {
    const matchesTab = tab === 'created' ? true : report.isInterested;
    const matchesStatus = status === 'all' || report.status === status;
    const matchesQuery = !query.trim() || `${report.code} ${report.title} ${report.ward} ${report.address}`.toLowerCase().includes(query.toLowerCase());
    return matchesTab && matchesStatus && matchesQuery;
  });

  const formatDate = (value: string) => {
    try {
      return new Intl.DateTimeFormat('vi-VN', { dateStyle: 'short', timeStyle: 'short', timeZone: 'Asia/Bangkok' }).format(new Date(value));
    } catch {
      return value;
    }
  };

  const handleConfirmAccept = async () => {
    if (!selectedReport) return;
    setIsConfirming(true);
    setActionError(null);
    try {
      const updated = await reportService.confirm(selectedReport.id, {
        decision: 'accept',
        comment: 'Người dân đã kiểm tra hiện trường và xác nhận hoàn thành.',
        version: selectedReport.version,
      });
      setSelectedReport(updated);
      await loadReports();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Không thể xác nhận hoàn thành.');
    } finally {
      setIsConfirming(false);
    }
  };

  const handleConfirmRework = async () => {
    if (!selectedReport || !reworkReason.trim()) return;
    setIsConfirming(true);
    setActionError(null);
    try {
      const updated = await reportService.confirm(selectedReport.id, {
        decision: 'rework',
        comment: reworkReason.trim(),
        version: selectedReport.version,
      });
      setSelectedReport(updated);
      setShowReworkInput(false);
      setReworkReason('');
      await loadReports();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Không thể yêu cầu xử lý lại.');
    } finally {
      setIsConfirming(false);
    }
  };

  return (
    <main className="portal-page portal-page--soft">
      <header className="portal-header">
        <Link className="portal-brand" to={ROUTES.HOME}><span>HN</span><strong>Make HN Better</strong></Link>
        <div><p className="eyebrow">Cổng dịch vụ người dân</p><h1>Phản ánh của tôi</h1></div>
        <Link className="button-link button-link--primary" to={ROUTES.CREATE_REPORT}>＋ Tạo phản ánh mới</Link>
      </header>

      <section className="portal-content portal-content--fluid">
        <div className="page-tabs" role="tablist" aria-label="Nhóm phản ánh">
          <button role="tab" aria-selected={tab === 'created'} className={tab === 'created' ? 'is-active' : ''} onClick={() => setTab('created')}>Đã gửi <span>{reports.length}</span></button>
          <button role="tab" aria-selected={tab === 'following'} className={tab === 'following' ? 'is-active' : ''} onClick={() => setTab('following')}>Đang theo dõi <span>{reports.filter((r) => r.isInterested).length}</span></button>
        </div>

        <div className="filter-bar">
          <label className="search-field"><span aria-hidden="true">⌕</span><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Tìm mã phản ánh, tiêu đề hoặc phường..." /></label>
          <select value={status} onChange={(e) => setStatus(e.target.value as ReportStatus | 'all')} aria-label="Trạng thái"><option value="all">Tất cả trạng thái</option>{REPORT_STATUSES.map((item) => <option key={item} value={item}>{REPORT_STATUS_META[item].label}</option>)}</select>
          <Button variant="ghost" onClick={() => { setStatus('all'); setQuery(''); }}>Xóa lọc</Button>
        </div>

        {isLoading ? (
          <div className="loading-block" style={{ padding: '3rem', textAlign: 'center' }}>Đang tải danh sách phản ánh...</div>
        ) : filtered.length ? (
          <div className="my-reports-layout" style={{ display: 'grid', gridTemplateColumns: selectedReport ? '1fr 1fr' : '1fr', gap: '1.5rem', marginTop: '1rem' }}>
            <div className="report-card-list">
              {filtered.map((report) => (
                <article
                  className={`report-list-card ${selectedReport?.id === report.id ? 'is-selected' : ''}`}
                  key={report.id}
                  style={{ cursor: 'pointer', border: selectedReport?.id === report.id ? '2px solid #0284c7' : undefined }}
                  onClick={() => setSelectedReport(report)}
                >
                  <img src={report.coverImage?.url || '/report-images/roads.svg'} alt="" />
                  <div className="report-list-card__body">
                    <div className="report-list-card__meta">
                      <span className="category-label"><i style={{ background: report.category.color }} />{report.category.name}</span>
                      <span>{report.ward}</span>
                      <span>{formatDate(report.updatedAt)}</span>
                    </div>
                    <h2>{report.title}</h2>
                    <p>{report.code} · {report.interestCount} người quan tâm</p>
                    <div className="report-list-card__actions">
                      <span className={`status-pill status-pill--${report.status}`}>{REPORT_STATUS_META[report.status].label}</span>
                      <Button variant="ghost" size="small" onClick={(e) => { e.stopPropagation(); setSelectedReport(report); }}>Chi tiết & Tiến trình →</Button>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            {selectedReport && (
              <div className="report-detail-drawer" style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '1.5rem', position: 'sticky', top: '1rem', maxHeight: 'calc(100vh - 2rem)', overflowY: 'auto' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                  <span className={`status-pill status-pill--${selectedReport.status}`}>{REPORT_STATUS_META[selectedReport.status].label}</span>
                  <button type="button" style={{ border: 'none', background: 'none', fontSize: '1.25rem', cursor: 'pointer' }} onClick={() => setSelectedReport(null)}>✕</button>
                </div>

                <h2>{selectedReport.title}</h2>
                <p style={{ color: '#64748b', fontSize: '0.85rem', marginBottom: '1rem' }}>{selectedReport.code} · {selectedReport.address}</p>

                {/* Confirm Flow Banner */}
                {selectedReport.status === 'pending_confirmation' && (
                  <div style={{ padding: '1rem', background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '8px', marginBottom: '1.25rem' }}>
                    <h4 style={{ color: '#166534', margin: '0 0 0.5rem 0' }}>🎉 Nhân viên đã nộp kết quả xử lý!</h4>
                    <p style={{ fontSize: '0.85rem', color: '#15803d', margin: '0 0 1rem 0' }}>Vui lòng kiểm tra ảnh bằng chứng bên dưới và xác nhận hoàn thành hoặc yêu cầu xử lý lại nếu chưa đạt.</p>

                    {actionError && <div className="page-alert page-alert--error" style={{ marginBottom: '0.75rem' }}>{actionError}</div>}

                    {!showReworkInput ? (
                      <div style={{ display: 'flex', gap: '0.75rem' }}>
                        <Button type="button" variant="primary" isLoading={isConfirming} onClick={() => void handleConfirmAccept()}>
                          ✅ Xác nhận hoàn thành
                        </Button>
                        <Button type="button" variant="secondary" disabled={isConfirming} onClick={() => setShowReworkInput(true)}>
                          ❌ Yêu cầu xử lý lại
                        </Button>
                      </div>
                    ) : (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                        <label className="field">
                          <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#991b1b' }}>Lý do chưa đạt yêu cầu *</span>
                          <textarea
                            rows={3}
                            value={reworkReason}
                            onChange={(e) => setReworkReason(e.target.value)}
                            placeholder="Mô tả cụ thể điểm chưa được xử lý triệt để..."
                          />
                        </label>
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                          <Button type="button" variant="primary" isLoading={isConfirming} disabled={!reworkReason.trim()} onClick={() => void handleConfirmRework()}>
                            Gửi yêu cầu làm lại
                          </Button>
                          <Button type="button" variant="ghost" onClick={() => setShowReworkInput(false)}>Hủy</Button>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Photos comparison */}
                <div style={{ marginBottom: '1.25rem' }}>
                  <h4 style={{ fontSize: '0.9rem', fontWeight: 700, marginBottom: '0.5rem' }}>Hình ảnh thực tế ({selectedReport.images.length} ảnh)</h4>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: '0.5rem' }}>
                    {selectedReport.images.map((img) => (
                      <div key={img.id} style={{ position: 'relative', borderRadius: '6px', overflow: 'hidden', border: '1px solid #cbd5e1' }}>
                        <img src={img.url} alt={img.alt} style={{ width: '100%', height: '100px', objectFit: 'cover' }} />
                        <span style={{ position: 'absolute', bottom: 4, left: 4, background: 'rgba(0,0,0,0.7)', color: '#fff', fontSize: '0.7rem', padding: '1px 5px', borderRadius: '3px' }}>
                          {img.stage === 'before' ? 'Trước' : img.stage === 'after' ? 'Sau xử lý' : 'Tiến độ'}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <ReportAuditTimeline events={selectedReport.events} />
              </div>
            )}
          </div>
        ) : (
          <div className="empty-panel">
            <strong>Không có phản ánh phù hợp</strong>
            <p>Thử xóa bộ lọc hoặc gửi một phản ánh mới trên địa bàn Hà Nội.</p>
            <Link className="button-link button-link--primary" to={ROUTES.CREATE_REPORT}>Tạo phản ánh mới</Link>
          </div>
        )}
      </section>
    </main>
  );
}
