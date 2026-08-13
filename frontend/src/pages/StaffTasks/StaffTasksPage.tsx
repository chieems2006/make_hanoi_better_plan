import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { LogoMark } from '@/components/common/LogoMark';
import { Button } from '@/components/ui/Button';
import { REPORT_PRIORITY_META } from '@/constants/report-priority';
import { REPORT_STATUS_META } from '@/constants/report-status';
import { ROUTES } from '@/constants/routes';
import { useAuth } from '@/hooks/useAuth';
import type { ReportPriority, ReportStatus } from '@/types/report.types';
import '../pages.css';

interface StaffTask {
  id: string;
  code: string;
  title: string;
  address: string;
  district: string;
  ward: string;
  category: string;
  priority: ReportPriority;
  status: Extract<ReportStatus, 'accepted' | 'in_progress' | 'rework' | 'completed' | 'pending_confirmation'>;
  dueAt: string;
  assignedAt: string;
  progress: number;
  image: string;
  afterImage?: string;
  citizenPhone: string;
  citizenName: string;
  description: string;
  fieldNotes: { id: string; timestamp: string; author: string; text: string; type?: 'system' | 'gps' | 'note' | 'photo' }[];
  checkInLocation?: string;
  checkedInAt?: string;
  coordinates: { lat: number; lng: number };
}

const initialTasks: StaffTask[] = [
  {
    id: 'task-1',
    code: 'HN-2026-00124',
    title: 'Điểm ngập sâu sau mưa lớn tại ngõ 477 Nguyễn Trãi',
    address: 'Ngõ 477 Nguyễn Trãi, Phường Thanh Xuân Nam, Quận Thanh Xuân, Hà Nội',
    district: 'Thanh Xuân',
    ward: 'Thanh Xuân Nam',
    category: 'Thoát nước & Hố ga',
    priority: 'urgent',
    status: 'in_progress',
    dueAt: '2026-08-07T18:00:00+07:00',
    assignedAt: '2026-08-07T08:30:00+07:00',
    progress: 55,
    image: 'https://images.unsplash.com/photo-1517649763962-0c623266010b?auto=format&fit=crop&w=800&q=80',
    citizenName: 'Lê Văn An',
    citizenPhone: '0988 123 456',
    description: 'Đoạn đường trước ngõ 477 đọng nước sâu 40cm sau trận mưa rào, nắp cống bị rác phủ kín làm tràn lên vỉa hè gây nghẽn giao thông.',
    coordinates: { lat: 20.9907, lng: 105.8128 },
    checkInLocation: '20.9907, 105.8128 (GPS Độ chính xác 3m)',
    checkedInAt: '09:15 - 07/08/2026',
    fieldNotes: [
      { id: 'fn-1', timestamp: '08:35 - 07/08/2026', author: 'Hệ thống', text: 'Quản trị viên đã phân công nhiệm vụ cho Đội Thi công Xử lý Hạ tầng #02.', type: 'system' },
      { id: 'fn-2', timestamp: '09:15 - 07/08/2026', author: 'Cán bộ Nguyễn Văn Bình', text: '📍 Check-in GPS tại ngã ba ngõ 477 Nguyễn Trãi. Bắt đầu khoanh vùng rào chắn an toàn.', type: 'gps' },
      { id: 'fn-3', timestamp: '10:00 - 07/08/2026', author: 'Cán bộ Nguyễn Văn Bình', text: 'Phát hiện túi nilon và bùn đất lấp kín 2 hố ga thu nước. Đang vớt rác và xả áp tuyến ống.', type: 'note' },
    ],
  },
  {
    id: 'task-2',
    code: 'HN-2026-00118',
    title: 'Vỉa hè bong tróc, sụt lở gần cổng trường THCS Giảng Võ',
    address: 'Số 12 Phố Giảng Võ, Phường Cát Linh, Quận Đống Đa, Hà Nội',
    district: 'Đống Đa',
    ward: 'Cát Linh',
    category: 'Đường & Vỉa hè',
    priority: 'high',
    status: 'accepted',
    dueAt: '2026-08-08T17:00:00+07:00',
    assignedAt: '2026-08-07T09:00:00+07:00',
    progress: 0,
    image: 'https://images.unsplash.com/photo-1584467735871-8e85353a8413?auto=format&fit=crop&w=800&q=80',
    citizenName: 'Nguyễn Thị Minh',
    citizenPhone: '0912 345 678',
    description: 'Khoảng 5m2 gạch vỉa hè vỡ nát, tạo gờ hẫng nguy hiểm cho học sinh và người già đi bộ.',
    coordinates: { lat: 21.0285, lng: 105.8270 },
    fieldNotes: [
      { id: 'fn-21', timestamp: '09:00 - 07/08/2026', author: 'Hệ thống', text: 'Nhiệm vụ đã tiếp nhận, đang chuẩn bị vật tư gạch lát vỉa hè & xi măng.', type: 'system' },
    ],
  },
  {
    id: 'task-3',
    code: 'HN-2026-00111',
    title: 'Biển quảng cáo lấn chiếm vỉa hè đường Quang Trung',
    address: '148 Đường Quang Trung, Phường Quang Trung, Quận Hà Đông, Hà Nội',
    district: 'Hà Đông',
    ward: 'Quang Trung',
    category: 'Trật tự đô thị',
    priority: 'urgent',
    status: 'rework',
    dueAt: '2026-08-07T16:00:00+07:00',
    assignedAt: '2026-08-06T14:00:00+07:00',
    progress: 70,
    image: 'https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?auto=format&fit=crop&w=800&q=80',
    citizenName: 'Phạm Hoàng Nam',
    citizenPhone: '0977 888 999',
    description: 'Cửa hàng dựng biển LED nhô ra lòng đường gây mất mỹ quan và che khuất tầm nhìn góc cua.',
    coordinates: { lat: 20.9712, lng: 105.7782 },
    fieldNotes: [
      { id: 'fn-31', timestamp: '15:00 - 06/08/2026', author: 'Cán bộ Nguyễn Văn Bình', text: 'Đã nhắc nhở chủ cửa hàng di dời biển quảng cáo.', type: 'note' },
      { id: 'fn-32', timestamp: '16:30 - 06/08/2026', author: 'Quản trị viên', text: '⚠️ Yêu cầu kiểm tra lại: Người dân phản ánh chủ nhà lại đưa biển ra sau khi đội thi công rút đi. Cần lập biên bản di dời dứt điểm.', type: 'system' },
    ],
  },
  {
    id: 'task-4',
    code: 'HN-2026-00105',
    title: 'Cành cây rậm rạp nguy cơ gãy đổ phố Trần Hưng Đạo',
    address: 'Gần số 52 Phố Trần Hưng Đạo, Phường Cửa Nam, Quận Hoàn Kiếm, Hà Nội',
    district: 'Hoàn Kiếm',
    ward: 'Cửa Nam',
    category: 'Cây xanh & Đô thị',
    priority: 'medium',
    status: 'completed',
    dueAt: '2026-08-06T17:00:00+07:00',
    assignedAt: '2026-08-05T10:00:00+07:00',
    progress: 100,
    image: 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=800&q=80',
    afterImage: 'https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?auto=format&fit=crop&w=800&q=80',
    citizenName: 'Đỗ Anh Tuấn',
    citizenPhone: '0936 555 123',
    description: 'Cành xà cừ khô sà xuống dây điện hạ thế, cần cắt tỉa trước mùa bão.',
    coordinates: { lat: 21.0227, lng: 105.8521 },
    checkInLocation: '21.0227, 105.8521 (Đã xác minh GPS)',
    checkedInAt: '11:00 - 06/08/2026',
    fieldNotes: [
      { id: 'fn-41', timestamp: '11:00 - 06/08/2026', author: 'Cán bộ Nguyễn Văn Bình', text: '📍 Check-in hiện trường xe cẩu chuyên dụng.', type: 'gps' },
      { id: 'fn-42', timestamp: '13:30 - 06/08/2026', author: 'Cán bộ Nguyễn Văn Bình', text: '✓ Đã hạ tải cành nguy hiểm, dọn dẹp cành tán và hoàn trả mặt bằng sạch sẽ.', type: 'note' },
    ],
  },
];

const sampleEvidencePhotos = [
  { url: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=800&q=80', label: 'Ảnh thi công sửa chữa' },
  { url: 'https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?auto=format&fit=crop&w=800&q=80', label: 'Ảnh mặt bằng hoàn thành' },
  { url: 'https://images.unsplash.com/photo-1509114397022-ed747cca3f65?auto=format&fit=crop&w=800&q=80', label: 'Ảnh kiểm tra thoát nước' },
  { url: 'https://images.unsplash.com/photo-1581094794329-c8112a89af12?auto=format&fit=crop&w=800&q=80', label: 'Ảnh biển báo trật tự' },
];

const formatDate = (value: string) => new Intl.DateTimeFormat('vi-VN', { dateStyle: 'short', timeStyle: 'short', timeZone: 'Asia/Bangkok' }).format(new Date(value));

export function StaffTasksPage() {
  const { user, logout } = useAuth();
  const [tasks, setTasks] = useState<StaffTask[]>(initialTasks);
  const [selectedId, setSelectedId] = useState(initialTasks[0]?.id ?? '');

  // Tab & Filters
  const [activeTab, setActiveTab] = useState<'details' | 'field_log' | 'evidence' | 'support'>('details');
  const [statusFilter, setStatusFilter] = useState<'all' | StaffTask['status']>('all');
  const [priorityFilter, setPriorityFilter] = useState<'all' | ReportPriority>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Interactive Action inputs
  const [noteText, setNoteText] = useState('');
  const [selectedEvidencePhoto, setSelectedEvidencePhoto] = useState(sampleEvidencePhotos[0].url);
  const [customPhotoUrl, setCustomPhotoUrl] = useState('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isGpsLoading, setIsGpsLoading] = useState(false);
  const [showCallModal, setShowCallModal] = useState(false);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const selected = tasks.find((task) => task.id === selectedId) ?? null;

  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      const matchesStatus = statusFilter === 'all' || task.status === statusFilter;
      const matchesPriority = priorityFilter === 'all' || task.priority === priorityFilter;
      const matchesQuery = searchQuery === ''
        || task.code.toLowerCase().includes(searchQuery.toLowerCase())
        || task.title.toLowerCase().includes(searchQuery.toLowerCase())
        || task.address.toLowerCase().includes(searchQuery.toLowerCase());

      return matchesStatus && matchesPriority && matchesQuery;
    });
  }, [priorityFilter, searchQuery, statusFilter, tasks]);

  // Actions
  const handleStartTask = () => {
    if (!selected) return;
    const now = new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) + ' - Hôm nay';
    const updated = tasks.map((t) => t.id === selected.id ? {
      ...t,
      status: 'in_progress' as const,
      progress: Math.max(t.progress, 20),
      fieldNotes: [
        ...t.fieldNotes,
        {
          id: `fn-${Date.now()}`,
          timestamp: now,
          author: user?.fullName ?? 'Cán bộ Hiện trường',
          text: '🚀 Đã tiếp nhận & bắt đầu triển khai xử lý tại hiện trường.',
          type: 'system' as const,
        },
      ],
    } : t);
    setTasks(updated);
    showToast(`✓ Đã bắt đầu thực hiện nhiệm vụ ${selected.code}.`);
  };

  const handleGpsCheckIn = () => {
    if (!selected) return;
    setIsGpsLoading(true);
    setTimeout(() => {
      setIsGpsLoading(false);
      const lat = selected.coordinates.lat + (Math.random() * 0.0004 - 0.0002);
      const lng = selected.coordinates.lng + (Math.random() * 0.0004 - 0.0002);
      const gpsString = `${lat.toFixed(4)}, ${lng.toFixed(4)} (Xác minh GPS ±3m)`;
      const now = new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) + ' - Hôm nay';

      const updated = tasks.map((t) => t.id === selected.id ? {
        ...t,
        checkInLocation: gpsString,
        checkedInAt: now,
        fieldNotes: [
          ...t.fieldNotes,
          {
            id: `fn-${Date.now()}`,
            timestamp: now,
            author: user?.fullName ?? 'Cán bộ Hiện trường',
            text: `📍 Xác nhận Check-in vị trí hiện trường: ${gpsString}`,
            type: 'gps' as const,
          },
        ],
      } : t);
      setTasks(updated);
      showToast(`📍 Định vị GPS hiện trường thành công!`);
    }, 600);
  };

  const handleAddNote = () => {
    if (!selected || !noteText.trim()) return;
    const now = new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
    const updated = tasks.map((t) => t.id === selected.id ? {
      ...t,
      fieldNotes: [
        ...t.fieldNotes,
        {
          id: `fn-${Date.now()}`,
          timestamp: `${now} - Hôm nay`,
          author: user?.fullName ?? 'Cán bộ Hiện trường',
          text: noteText.trim(),
          type: 'note' as const,
        },
      ],
    } : t);
    setTasks(updated);
    setNoteText('');
    showToast(`📝 Đã ghi nhật ký thi công hiện trường.`);
  };

  const handleUpdateProgress = (val: number) => {
    if (!selected) return;
    const updated = tasks.map((t) => t.id === selected.id ? {
      ...t,
      progress: val,
    } : t);
    setTasks(updated);
    showToast(`📈 Đã cập nhật tiến độ lên ${val}%.`);
  };

  const handleCompleteTask = () => {
    if (!selected) return;
    const finalPhoto = customPhotoUrl.trim() || selectedEvidencePhoto;
    const now = new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) + ' - Hôm nay';

    const updated = tasks.map((t) => t.id === selected.id ? {
      ...t,
      status: 'completed' as const,
      progress: 100,
      afterImage: finalPhoto,
      fieldNotes: [
        ...t.fieldNotes,
        {
          id: `fn-${Date.now()}`,
          timestamp: now,
          author: user?.fullName ?? 'Cán bộ Hiện trường',
          text: `🎉 Hoàn thành xử lý hiện trường 100%. Đã đính kèm ảnh nghiệm thu kết quả thi công.`,
          type: 'photo' as const,
        },
      ],
    } : t);
    setTasks(updated);
    showToast(`🎉 Đã nộp báo cáo nghiệm thu nhiệm vụ ${selected.code}!`);
  };

  return (
    <main className="portal-page portal-page--soft">
      {/* Toast Banner */}
      {toastMessage ? (
        <div className="admin-toast-banner" role="status">
          {toastMessage}
        </div>
      ) : null}

      {/* Citizen Call Modal */}
      {showCallModal && selected ? (
        <div className="modal-backdrop" onClick={() => setShowCallModal(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <header className="modal-header">
              <h3>📞 Liên hệ Người phản ánh</h3>
              <button type="button" className="close-btn" onClick={() => setShowCallModal(false)}>✕</button>
            </header>
            <div className="modal-body text-center" style={{ textAlign: 'center', padding: '1.5rem' }}>
              <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>👤</div>
              <h3 style={{ margin: '0 0 0.25rem 0', color: '#0F172A' }}>{selected.citizenName}</h3>
              <p style={{ color: '#047857', fontWeight: 800, fontSize: '1.25rem', margin: '0 0 1rem 0' }}>{selected.citizenPhone}</p>
              <p style={{ fontSize: '0.88rem', color: '#64748B', marginBottom: '1.25rem' }}>
                Phản ánh: {selected.title}
              </p>
              <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center' }}>
                <a
                  href={`tel:${selected.citizenPhone.replace(/\s+/g, '')}`}
                  className="button-link button-link--primary"
                  style={{ background: '#059669', padding: '0.6rem 1.25rem' }}
                >
                  📲 Gọi trực tiếp Hotline
                </a>
                <Button variant="ghost" onClick={() => setShowCallModal(false)}>Đóng</Button>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {/* Header */}
      <header className="portal-header portal-header--staff">
        <Link className="portal-brand" to={ROUTES.HOME}>
          <LogoMark variant="dark" />
          <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.15 }}>
            <strong style={{ color: '#ffffff', fontSize: '1.05rem', fontWeight: 800, letterSpacing: '0.02em' }}>HANOI GUARD</strong>
            <small style={{ color: '#a7f3d0', fontSize: '0.68rem', fontWeight: 700 }}>Make Ha Noi Better</small>
          </div>
        </Link>
        <div>
          <span className="header-role-badge header-role-badge--staff">👷 TRẠM TÁC NGHIỆP CÁN BỘ HIỆN TRƯỜNG</span>
          <p className="eyebrow">Đội Xử lý Hạ tầng &amp; Đô thị Hà Nội</p>
          <h1>Quản lý Nhiệm vụ &amp; Báo cáo Thi công</h1>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <Link className="button-link" to={ROUTES.HOME} style={{ fontSize: '0.82rem' }}>🌐 Xem Bản đồ Công khai</Link>
          {user ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', background: '#047857', padding: '0.3rem 0.65rem', borderRadius: '0.5rem', border: '1px solid #059669' }}>
              <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#ECFDF5' }}>
                👷 {user.fullName}
              </span>
              <button
                type="button"
                onClick={logout}
                style={{
                  padding: '0.2rem 0.5rem',
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  borderRadius: '0.3rem',
                  border: '1px solid #FCA5A5',
                  background: '#991B1B',
                  color: '#FFFFFF',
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

      <section className="portal-content portal-content--wide" style={{ padding: '1.25rem 1.5rem' }}>
        {/* Metric summary strip */}
        <div className="staff-metrics-strip">
          <div className="staff-metric-card staff-metric-card--total">
            <div className="metric-icon">📋</div>
            <div>
              <span>Tổng nhiệm vụ</span>
              <strong>{tasks.length}</strong>
            </div>
          </div>
          <div className="staff-metric-card staff-metric-card--progress">
            <div className="metric-icon">🚜</div>
            <div>
              <span>Đang xử lý</span>
              <strong className="text-primary">{tasks.filter((t) => t.status === 'in_progress').length}</strong>
            </div>
          </div>
          <div className="staff-metric-card staff-metric-card--rework">
            <div className="metric-icon">⚠️</div>
            <div>
              <span>Yêu cầu sửa lại</span>
              <strong className="text-warning">{tasks.filter((t) => t.status === 'rework').length}</strong>
            </div>
          </div>
          <div className="staff-metric-card staff-metric-card--done">
            <div className="metric-icon">✅</div>
            <div>
              <span>Đã hoàn thành</span>
              <strong className="text-success">{tasks.filter((t) => t.status === 'completed').length}</strong>
            </div>
          </div>
          <div className="staff-metric-card staff-metric-card--offline">
            <div className="metric-icon">📡</div>
            <div>
              <span>Trạng thái kết nối</span>
              <small className="text-success" style={{ fontWeight: 800 }}>🟢 Online (Đã đồng bộ GPS)</small>
            </div>
          </div>
        </div>

        {/* Filter & Search Bar */}
        <div className="staff-filter-bar">
          <div className="search-input-wrapper" style={{ flex: 1, minWidth: '220px' }}>
            <input
              type="text"
              placeholder="🔍 Tìm theo mã HN-2026, tên đường, nội dung..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="staff-search-input"
            />
          </div>

          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
              className="staff-select"
            >
              <option value="all">Tất cả trạng thái</option>
              <option value="accepted">Đã nhận (Chưa làm)</option>
              <option value="in_progress">Đang thi công</option>
              <option value="rework">Cần sửa lại</option>
              <option value="completed">Đã nghiệm thu</option>
            </select>

            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value as typeof priorityFilter)}
              className="staff-select"
            >
              <option value="all">Tất cả mức ưu tiên</option>
              <option value="urgent">🔴 Khẩn cấp</option>
              <option value="high">🟠 Cao</option>
              <option value="medium">🟡 Trung bình</option>
              <option value="low">🟢 Thấp</option>
            </select>

            {(statusFilter !== 'all' || priorityFilter !== 'all' || searchQuery) && (
              <Button
                variant="ghost"
                onClick={() => { setStatusFilter('all'); setPriorityFilter('all'); setSearchQuery(''); }}
                style={{ fontSize: '0.8rem' }}
              >
                Reset lọc
              </Button>
            )}
          </div>
        </div>

        {/* Split Workspace */}
        <div className="staff-split-workspace">
          {/* Left Panel: Task Cards List */}
          <aside className="staff-task-list" aria-label="Danh sách nhiệm vụ">
            <div className="task-list-header">
              <span>DANH SÁCH NHIỆM VỤ ({filteredTasks.length})</span>
            </div>
            <div className="task-list-scroll">
              {filteredTasks.map((task) => {
                const isSelected = selectedId === task.id;
                const isUrgent = task.priority === 'urgent' || task.priority === 'high';

                return (
                  <article
                    key={task.id}
                    className={`staff-task-card ${isSelected ? 'is-selected' : ''} ${isUrgent ? 'is-urgent' : ''}`}
                    onClick={() => {
                      setSelectedId(task.id);
                    }}
                  >
                    <div className="card-top-bar">
                      <span className="task-code">{task.code}</span>
                      <span className={`priority-badge priority-badge--${task.priority}`}>
                        {REPORT_PRIORITY_META[task.priority].label}
                      </span>
                    </div>

                    <h3 className="task-card-title">{task.title}</h3>
                    <p className="task-card-address">📍 {task.address}</p>

                    <div className="task-card-progress-bar">
                      <div className="progress-fill" style={{ width: `${task.progress}%` }} />
                    </div>

                    <div className="card-bottom-bar">
                      <span className={`status-pill status-pill--${task.status}`}>
                        {REPORT_STATUS_META[task.status].label}
                      </span>
                      <span className="progress-percent-text">{task.progress}%</span>
                      {task.checkInLocation ? (
                        <span className="gps-verified-tag" title="Đã xác minh GPS">📍 GPS</span>
                      ) : null}
                    </div>
                  </article>
                );
              })}

              {filteredTasks.length === 0 && (
                <div style={{ padding: '2rem 1rem', textAlign: 'center', color: '#64748B' }}>
                  <p>Không tìm thấy nhiệm vụ phù hợp với bộ lọc.</p>
                </div>
              )}
            </div>
          </aside>

          {/* Right Panel: Detail & Interactive Field Tools */}
          <section className="staff-task-detail" aria-live="polite">
            {selected ? (
              <div className="detail-card-container">
                {/* Header Banner */}
                <div className="staff-detail-banner">
                  <div className="banner-left">
                    <span className="code-pill">{selected.code}</span>
                    <span className={`status-pill status-pill--${selected.status}`}>
                      {REPORT_STATUS_META[selected.status].label}
                    </span>
                    <span className={`priority-badge priority-badge--${selected.priority}`}>
                      Ưu tiên: {REPORT_PRIORITY_META[selected.priority].label}
                    </span>
                  </div>

                  <div className="banner-right">
                    <button
                      type="button"
                      onClick={() => setShowCallModal(true)}
                      className="btn-phone-contact"
                    >
                      📞 Gọi Dân ({selected.citizenName})
                    </button>
                    <Link
                      to={`/reports/${selected.id}`}
                      className="btn-map-link"
                      target="_blank"
                    >
                      🗺️ Mở Bản đồ Story
                    </Link>
                  </div>
                </div>

                <div className="staff-detail-title-block">
                  <h2>{selected.title}</h2>
                  <p className="address-line">📍 <strong>Vị trí:</strong> {selected.address}</p>
                </div>

                {/* Sub Navigation Tabs inside detail */}
                <div className="staff-detail-tabs">
                  <button
                    type="button"
                    className={`tab-btn ${activeTab === 'details' ? 'active' : ''}`}
                    onClick={() => setActiveTab('details')}
                  >
                    📌 Hiện trạng &amp; Vị trí
                  </button>
                  <button
                    type="button"
                    className={`tab-btn ${activeTab === 'field_log' ? 'active' : ''}`}
                    onClick={() => setActiveTab('field_log')}
                  >
                    📝 Nhật ký Thi công ({selected.fieldNotes.length})
                  </button>
                  <button
                    type="button"
                    className={`tab-btn ${activeTab === 'evidence' ? 'active' : ''}`}
                    onClick={() => setActiveTab('evidence')}
                  >
                    📸 Bằng chứng Nghiệm thu
                  </button>
                </div>

                {/* TAB 1: DETAILS & LOCATION */}
                {activeTab === 'details' && (
                  <div className="tab-content-body">
                    <div className="photo-comparison-grid">
                      <div className="photo-card">
                        <span className="photo-tag photo-tag--before">📷 Ảnh Hiện Trạng Tiếp Nhận</span>
                        <img src={selected.image} alt="Hiện trạng" className="photo-preview-img" />
                      </div>

                      {selected.afterImage ? (
                        <div className="photo-card">
                          <span className="photo-tag photo-tag--after">✨ Ảnh Nghiệm Thu Hoàn Thành</span>
                          <img src={selected.afterImage} alt="Nghiệm thu" className="photo-preview-img" />
                        </div>
                      ) : (
                        <div className="photo-card photo-card--placeholder">
                          <span className="photo-tag">📷 Ảnh Sau Thi Công</span>
                          <div className="placeholder-box">
                            <p>Chưa tải ảnh bằng chứng sau khi hoàn thành.</p>
                            <Button size="small" onClick={() => setActiveTab('evidence')}>
                              ＋ Tải ảnh nghiệm thu
                            </Button>
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="info-grid-box">
                      <div className="info-item">
                        <small>Danh mục hạ tầng</small>
                        <strong>{selected.category}</strong>
                      </div>
                      <div className="info-item">
                        <small>Khu vực quản lý</small>
                        <strong>Phường {selected.ward}, {selected.district}</strong>
                      </div>
                      <div className="info-item">
                        <small>Thời gian phân công</small>
                        <strong>{formatDate(selected.assignedAt)}</strong>
                      </div>
                      <div className="info-item">
                        <small>Hạn chót SLA</small>
                        <strong className="text-danger">{formatDate(selected.dueAt)}</strong>
                      </div>
                    </div>

                    <div className="description-box">
                      <h4>📄 Nội dung phản ánh từ người dân ({selected.citizenName}):</h4>
                      <p>"{selected.description}"</p>
                    </div>

                    {/* GPS Verification Box */}
                    <div className="gps-verification-panel">
                      <div className="gps-panel-left">
                        <h4>📍 Định vị GPS Hiện trường Tác nghiệp</h4>
                        {selected.checkInLocation ? (
                          <div className="gps-status-badge text-success">
                            ✓ Đã xác minh: <strong>{selected.checkInLocation}</strong> ({selected.checkedInAt})
                          </div>
                        ) : (
                          <p className="muted-text">Chưa check-in GPS tại vị trí hiện trường.</p>
                        )}
                      </div>

                      <Button
                        onClick={handleGpsCheckIn}
                        disabled={isGpsLoading}
                        style={{ background: '#047857', color: '#FFFFFF' }}
                      >
                        {isGpsLoading ? '⏳ Đang định vị GPS...' : '📍 Xác nhận Check-in GPS'}
                      </Button>
                    </div>
                  </div>
                )}

                {/* TAB 2: FIELD LOG & PROGRESS */}
                {activeTab === 'field_log' && (
                  <div className="tab-content-body">
                    {/* Progress Control Box */}
                    <div className="progress-control-card">
                      <div className="progress-card-top">
                        <h4>📈 Tiến độ xử lý hiện tại</h4>
                        <strong className="progress-big-number">{selected.progress}%</strong>
                      </div>

                      <div className="progress-track-bar">
                        <div className="track-fill" style={{ width: `${selected.progress}%` }} />
                      </div>

                      <div className="progress-quick-btns">
                        {[20, 40, 60, 80, 100].map((val) => (
                          <button
                            key={val}
                            type="button"
                            className={`btn-step ${selected.progress === val ? 'is-active' : ''}`}
                            onClick={() => handleUpdateProgress(val)}
                          >
                            {val}%
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Start Task prompt if accepted */}
                    {selected.status === 'accepted' && (
                      <div className="action-prompt-box">
                        <p>💡 Nhiệm vụ đang ở trạng thái <strong>Đã tiếp nhận</strong>. Hãy bấm bắt đầu để thông báo cho hệ thống bạn đang di chuyển đến hiện trường.</p>
                        <Button onClick={handleStartTask} className="button-block" style={{ background: '#059669' }}>
                          🚀 Bắt đầu xử lý hiện trường
                        </Button>
                      </div>
                    )}

                    {/* Field Notes Feed */}
                    <div className="notes-feed-container">
                      <h4>📜 Nhật ký &amp; Cập nhật Hiện trường</h4>

                      <div className="notes-feed-list">
                        {selected.fieldNotes.map((note) => (
                          <div key={note.id} className={`note-feed-item note-feed-item--${note.type || 'note'}`}>
                            <div className="note-header">
                              <strong>{note.author}</strong>
                              <small>{note.timestamp}</small>
                            </div>
                            <p className="note-body">{note.text}</p>
                          </div>
                        ))}
                      </div>

                      {/* Add new note row */}
                      <div className="add-note-input-group">
                        <input
                          type="text"
                          placeholder="Viết ghi chú thi công (ví dụ: Đã xong đào đường hố ga...)"
                          value={noteText}
                          onChange={(e) => setNoteText(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && handleAddNote()}
                          className="note-input"
                        />
                        <Button onClick={handleAddNote} style={{ background: '#047857' }}>
                          Gửi Nhật Ký
                        </Button>
                      </div>
                    </div>
                  </div>
                )}

                {/* TAB 3: EVIDENCE & COMPLETION */}
                {activeTab === 'evidence' && (
                  <div className="tab-content-body">
                    {selected.status === 'completed' ? (
                      <div className="completed-success-card">
                        <div className="success-icon-badge">✅</div>
                        <h3>Nhiệm vụ đã hoàn thành &amp; Đã nộp Báo cáo Nghiệm thu!</h3>
                        <p>Ảnh nghiệm thu đã đăng tải thành công trên bản đồ công khai HANOI GUARD — Make Ha Noi Better.</p>
                        {selected.afterImage ? (
                          <img src={selected.afterImage} alt="Ảnh nghiệm thu" className="completed-preview-img" />
                        ) : null}
                      </div>
                    ) : (
                      <div className="evidence-upload-card">
                        <h3>📸 Tải Ảnh Bằng Chứng Sau Khi Hoàn Thành</h3>
                        <p className="muted-text">
                          Chọn ảnh từ mẫu có sẵn hoặc dán đường dẫn URL ảnh thực tế từ thiết bị di động:
                        </p>

                        <div className="sample-photo-picker">
                          {sampleEvidencePhotos.map((photo, i) => (
                            <div
                              key={i}
                              className={`sample-photo-item ${selectedEvidencePhoto === photo.url ? 'is-selected' : ''}`}
                              onClick={() => {
                                setSelectedEvidencePhoto(photo.url);
                                setCustomPhotoUrl('');
                              }}
                            >
                              <img src={photo.url} alt={photo.label} />
                              <span>{photo.label}</span>
                            </div>
                          ))}
                        </div>

                        <div className="custom-photo-url-row" style={{ marginTop: '1rem' }}>
                          <label style={{ fontSize: '0.82rem', fontWeight: 700, display: 'block', marginBottom: '0.35rem' }}>
                            Hoặc nhập URL ảnh từ máy/máy ảnh hiện trường:
                          </label>
                          <input
                            type="url"
                            placeholder="https://..."
                            value={customPhotoUrl}
                            onChange={(e) => setCustomPhotoUrl(e.target.value)}
                            className="staff-search-input"
                            style={{ width: '100%' }}
                          />
                        </div>

                        <div className="completion-final-box" style={{ marginTop: '1.5rem' }}>
                          <Button
                            onClick={handleCompleteTask}
                            className="button-block"
                            style={{ background: '#16A34A', fontSize: '1rem', padding: '0.85rem' }}
                          >
                            ✓ Xác nhận Hoàn thành Nhiệm vụ &amp; Nộp Báo cáo Nghiệm thu
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ) : (
              <div className="empty-selection-card">
                <p>Vui lòng chọn một nhiệm vụ từ danh sách bên trái để bắt đầu tác nghiệp.</p>
              </div>
            )}
          </section>
        </div>
      </section>
    </main>
  );
}
