import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { ReportAuditTimeline } from '@/components/report/ReportAuditTimeline';
import { REPORT_STATUS_META } from '@/constants/report-status';
import { ROUTES } from '@/constants/routes';
import { staffService } from '@/services/staff.service';
import type { StoryReport } from '@/types/report.types';
import '../pages.css';

type TaskTab = 'new_assigned' | 'rework' | 'completed';

export function StaffTasksPage() {
  const [tab, setTab] = useState<TaskTab>('new_assigned');
  const [tasks, setTasks] = useState<StoryReport[]>([]);
  const [selectedId, setSelectedId] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);

  // Form states for submitting resolution
  const [actionTaken, setActionTaken] = useState('');
  const [resultSummary, setResultSummary] = useState('');
  const [evidenceFiles, setEvidenceFiles] = useState<File[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const loadTasks = async () => {
    setIsLoading(true);
    try {
      const res = await staffService.list({ tab });
      const fullList = await Promise.all(res.items.map((item) => staffService.detail(item.id)));
      setTasks(fullList);
      if (fullList.length && !selectedId) {
        setSelectedId(fullList[0].id);
      }
    } catch {
      // ignore
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void loadTasks();
  }, [tab]);

  const selectedTask = tasks.find((t) => t.id === selectedId) || tasks[0] || null;

  const formatDate = (value: string) => {
    try {
      return new Intl.DateTimeFormat('vi-VN', { dateStyle: 'short', timeStyle: 'short', timeZone: 'Asia/Bangkok' }).format(new Date(value));
    } catch {
      return value;
    }
  };

  const handleStartWork = async () => {
    if (!selectedTask) return;
    setIsSubmitting(true);
    setStatusMessage(null);
    try {
      await staffService.start(selectedTask.id, { version: selectedTask.version });
      setStatusMessage('⚙️ Đã chuyển trạng thái sang Đang xử lý.');
      await loadTasks();
    } catch (err) {
      setStatusMessage(err instanceof Error ? err.message : 'Không thể bắt đầu xử lý.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmitResolution = async () => {
    if (!selectedTask || !actionTaken.trim() || !resultSummary.trim()) return;
    setIsSubmitting(true);
    setStatusMessage(null);
    try {
      await staffService.submitResolution(selectedTask.id, {
        actionTaken: actionTaken.trim(),
        resultSummary: resultSummary.trim(),
        version: selectedTask.version,
        afterImages: evidenceFiles,
      });
      setStatusMessage('✅ Đã hoàn thành nhiệm vụ & chuyển sang trạng thái "Chờ người dân xác nhận"!');
      setActionTaken('');
      setResultSummary('');
      setEvidenceFiles([]);
      await loadTasks();
    } catch (err) {
      setStatusMessage(err instanceof Error ? err.message : 'Lỗi khi nộp kết quả.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="portal-page portal-page--soft">
      <header className="portal-header">
        <Link className="portal-brand" to={ROUTES.HOME}><span>HN</span><strong>Make HN Better</strong></Link>
        <div><p className="eyebrow">Cổng nhân viên hiện trường</p><h1>Danh sách nhiệm vụ được giao</h1></div>
        <Link className="button-link" to={ROUTES.HOME}>Xem bản đồ</Link>
      </header>

      <section className="portal-content portal-content--fluid">
        <div className="page-tabs" role="tablist">
          <button role="tab" aria-selected={tab === 'new_assigned'} className={tab === 'new_assigned' ? 'is-active' : ''} onClick={() => setTab('new_assigned')}>Nhiệm vụ mới & Đang xử lý</button>
          <button role="tab" aria-selected={tab === 'rework'} className={tab === 'rework' ? 'is-active' : ''} onClick={() => setTab('rework')}>⚠️ Yêu cầu làm lại (Rework)</button>
          <button role="tab" aria-selected={tab === 'completed'} className={tab === 'completed' ? 'is-active' : ''} onClick={() => setTab('completed')}>Đã nộp kết quả / Đã hoàn thành</button>
        </div>

        {isLoading ? (
          <div className="loading-block" style={{ padding: '3rem', textAlign: 'center' }}>Đang tải danh sách nhiệm vụ...</div>
        ) : (
          <div className="admin-workspace">
            <section className="admin-queue" aria-label="Nhiệm vụ">
              <header><strong>{tasks.length} nhiệm vụ</strong><small>Địa bàn Hà Nội</small></header>
              {tasks.map((task) => (
                <button
                  key={task.id}
                  type="button"
                  className={`admin-report-row ${selectedTask?.id === task.id ? 'is-selected' : ''}`}
                  onClick={() => setSelectedId(task.id)}
                >
                  <img src={task.coverImage?.url || '/report-images/roads.svg'} alt="" />
                  <span>
                    <small>{task.code} · {formatDate(task.updatedAt)}</small>
                    <strong>{task.title}</strong>
                    <em>{task.ward} · {task.category.name}</em>
                    <span className="row-badges">
                      <i className={`status-pill status-pill--${task.status}`}>{REPORT_STATUS_META[task.status].label}</i>
                    </span>
                  </span>
                </button>
              ))}
            </section>

            <section className="admin-detail" aria-live="polite">
              {selectedTask ? (
                <>
                  <div className="detail-hero">
                    <img src={selectedTask.coverImage?.url || '/report-images/roads.svg'} alt="" />
                    <div>
                      <span className={`status-pill status-pill--${selectedTask.status}`}>{REPORT_STATUS_META[selectedTask.status].label}</span>
                      <h2>{selectedTask.title}</h2>
                      <p>{selectedTask.code} · {selectedTask.address}</p>
                    </div>
                  </div>

                  <dl className="detail-facts">
                    <div><dt>Địa điểm chính xác</dt><dd>{selectedTask.address}</dd></div>
                    <div><dt>Phường / Quận</dt><dd>{selectedTask.ward}</dd></div>
                    <div><dt>Tọa độ GPS</dt><dd>{selectedTask.publicLocation.lat.toFixed(4)}, {selectedTask.publicLocation.lng.toFixed(4)}</dd></div>
                    <div><dt>Hạn hoàn thành</dt><dd>{selectedTask.dueAt ? formatDate(selectedTask.dueAt) : 'Trong 48 giờ'}</dd></div>
                  </dl>

                  {statusMessage && <div className="page-alert page-alert--success" style={{ marginBottom: '1rem' }}>{statusMessage}</div>}

                  {/* Task Action Panel */}
                  <section className="decision-panel">
                    <h3>Cập nhật tiến độ & Kết quả xử lý hiện trường</h3>

                    {selectedTask.status === 'accepted' && (
                      <div style={{ padding: '1rem', background: '#e0f2fe', borderRadius: '8px', marginBottom: '1rem' }}>
                        <p style={{ color: '#0369a1', margin: '0 0 0.75rem 0' }}>Bấm nút bên dưới để xác nhận đã tiếp cận hiện trường và bắt đầu xử lý sự cố.</p>
                        <Button type="button" isLoading={isSubmitting} onClick={() => void handleStartWork()}>
                          🚀 Bắt đầu xử lý
                        </Button>
                      </div>
                    )}

                    {(selectedTask.status === 'in_progress' || selectedTask.status === 'rework') && (
                      <div className="page-form">
                        <label className="field">
                          <span>Biện pháp / Hành động đã thực hiện *</span>
                          <input
                            value={actionTaken}
                            onChange={(e) => setActionTaken(e.target.value)}
                            placeholder="Ví dụ: Đã đào bỏ phần gạch vỉa hè hư hỏng, đầm lại nền và lát mới..."
                          />
                        </label>
                        <label className="field">
                          <span>Tóm tắt kết quả xử lý *</span>
                          <textarea
                            rows={3}
                            value={resultSummary}
                            onChange={(e) => setResultSummary(e.target.value)}
                            placeholder="Hiện trạng đã được khôi phục hoàn toàn, lối đi thông thoáng..."
                          />
                        </label>
                        <label className="field">
                          <span>Ảnh bằng chứng sau xử lý (After photo)</span>
                          <input
                            type="file"
                            accept="image/*"
                            multiple
                            onChange={(e) => setEvidenceFiles(Array.from(e.target.files || []))}
                          />
                          <small>Tải lên ảnh chụp tại hiện trường sau khi hoàn thành.</small>
                        </label>

                        <Button
                          type="button"
                          isLoading={isSubmitting}
                          disabled={!actionTaken.trim() || !resultSummary.trim()}
                          onClick={() => void handleSubmitResolution()}
                        >
                          ✅ Nộp kết quả & Gửi người dân nghiệm thu
                        </Button>
                      </div>
                    )}
                  </section>

                  <ReportAuditTimeline events={selectedTask.events} />
                </>
              ) : (
                <div className="empty-panel"><strong>Chọn một nhiệm vụ được giao</strong></div>
              )}
            </section>
          </div>
        )}
      </section>
    </main>
  );
}
