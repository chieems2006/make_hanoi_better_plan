import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { LogoMark } from '@/components/common/LogoMark';
import { NotificationCenter } from '@/components/common/NotificationCenter';
import { Button } from '@/components/ui/Button';
import { REPORT_PRIORITY_META } from '@/constants/report-priority';
import { REPORT_STATUS_META } from '@/constants/report-status';
import { ROUTES } from '@/constants/routes';
import { useAuth } from '@/hooks/useAuth';
import { initialMapReports } from '@/services/mock/map.mock';
import { syncedReportService, type SyncedReport } from '@/services/synced-reports';
import type { ReportPriority, ReportStatus } from '@/types/report.types';
import '../pages.css';

interface DetailedReportData {
  id: string;
  code: string;
  title: string;
  description: string;
  category: {
    code: string;
    name: string;
    color: string;
  };
  status: ReportStatus;
  priority: ReportPriority;
  ward: string;
  address: string;
  coordinates: [number, number]; // [lng, lat]
  interestCount: number;
  isInterested: boolean;
  isVerified: boolean;
  submittedAt: string;
  updatedAt: string;
  dueAt?: string;
  assignedDepartment?: string;
  assignedStaff?: string;
  coverImage: string;
  images: Array<{
    id: string;
    url: string;
    kind: 'before' | 'progress' | 'after';
    caption: string;
    uploadedAt: string;
  }>;
  events: Array<{
    id: string;
    status: ReportStatus;
    title: string;
    actor: string;
    actorRole: 'CITIZEN' | 'STAFF' | 'ADMIN' | 'SYSTEM';
    note?: string;
    timestamp: string;
  }>;
  messages: Array<{
    id: string;
    actorName: string;
    actorRole: 'CITIZEN' | 'STAFF' | 'ADMIN' | 'SYSTEM';
    body: string;
    createdAt: string;
  }>;
}

const mockDatabase: Record<string, DetailedReportData> = {
  'report-nguyen-trai': {
    id: 'report-nguyen-trai',
    code: 'HN-2026-00124',
    title: 'Điểm ngập sâu sau mưa lớn tại đoạn đường Nguyễn Trãi',
    description: 'Nước dâng nhanh hơn 40cm tràn lên vỉa hè sau cơn mưa chiều, che khuất mặt đường và các hố ga xung quanh ngõ 477 Nguyễn Trãi. Điểm ngập gây ùn tắc giao thông nghiêm trọng trong giờ cao điểm và ảnh hưởng tới các hộ dân xung quanh.',
    category: { code: 'DRAINAGE', name: 'Thoát nước', color: '#357CA5' },
    status: 'in_progress',
    priority: 'high',
    ward: 'Thanh Xuân',
    address: 'Ngõ 477 Nguyễn Trãi, Phường Thanh Xuân, Hà Nội',
    coordinates: [105.814, 21.003],
    interestCount: 67,
    isInterested: false,
    isVerified: true,
    submittedAt: '2026-07-27T10:20:00+07:00',
    updatedAt: '2026-07-28T08:15:00+07:00',
    dueAt: '2026-07-31T17:30:00+07:00',
    assignedDepartment: 'Đơn vị Thoát nước Thanh Xuân',
    assignedStaff: 'Nguyễn Minh Anh',
    coverImage: '/report-images/drainage.svg',
    images: [
      { id: 'img-1', url: '/report-images/drainage.svg', kind: 'before', caption: 'Hiện trạng điểm ngập dâng cao lúc 10h15', uploadedAt: '2026-07-27T10:20:00+07:00' },
      { id: 'img-2', url: '/report-images/drainage.svg', kind: 'progress', caption: 'Công nhân thoát nước đang vớt rác rãnh thu', uploadedAt: '2026-07-28T08:10:00+07:00' },
    ],
    events: [
      { id: 'ev-1', status: 'new', title: 'Tạo phản ánh mới', actor: 'Người dân', actorRole: 'CITIZEN', note: 'Ghim vị trí GPS chính xác và gửi ảnh hiện trường.', timestamp: '2026-07-27T10:20:00+07:00' },
      { id: 'ev-2', status: 'accepted', title: 'Tiếp nhận & Xác minh', actor: 'Quản trị viên Ban Đô thị', actorRole: 'ADMIN', note: 'Đã xác minh vị trí và gán ưu tiên Cao theo SLA 48h.', timestamp: '2026-07-27T14:00:00+07:00' },
      { id: 'ev-3', status: 'in_progress', title: 'Bắt đầu xử lý', actor: 'Nguyễn Minh Anh', actorRole: 'STAFF', note: 'Đội thi công đã điều xe hút bùn và công nhân vớt rác thông rãnh.', timestamp: '2026-07-28T08:15:00+07:00' },
    ],
    messages: [
      { id: 'msg-1', actorName: 'Nguyễn Văn Hùng', actorRole: 'CITIZEN', body: 'Nước đã bắt đầu rút nhẹ nhưng rác tắc ở cống góc đường vẫn còn rất nhiều, mong đội xử lý dọn sạch.', createdAt: '2026-07-27T16:30:00+07:00' },
      { id: 'msg-2', actorName: 'Nguyễn Minh Anh', actorRole: 'STAFF', body: 'Đội thoát nước đã có mặt tại ngõ 477 và đang tiến hành móc bùn rác cửa cống.', createdAt: '2026-07-28T08:20:00+07:00' },
    ],
  },
  'report-order': {
    id: 'report-order',
    code: 'HN-2026-00111',
    title: 'Vật dụng lấn chiếm toàn bộ lối đi bộ vỉa hè đường Quang Trung',
    description: 'Biển quảng cáo và bàn ghế kinh doanh bày bừa bãi chiếm trọn vỉa hè, buộc người đi bộ phải đi xuống lòng đường gây mất an toàn giao thông.',
    category: { code: 'ORDER', name: 'Trật tự đô thị', color: '#A62B34' },
    status: 'rework',
    priority: 'urgent',
    ward: 'Hà Đông',
    address: 'Đường Quang Trung, Phường Hà Đông, Hà Nội',
    coordinates: [105.778, 20.971],
    interestCount: 18,
    isInterested: true,
    isVerified: true,
    submittedAt: '2026-07-26T14:10:00+07:00',
    updatedAt: '2026-07-28T12:25:00+07:00',
    dueAt: '2026-07-30T15:00:00+07:00',
    assignedDepartment: 'Đội Quản lý Trật tự Đô thị Hà Đông',
    assignedStaff: 'Trần Văn B',
    coverImage: '/report-images/order.svg',
    images: [
      { id: 'img-10', url: '/report-images/order.svg', kind: 'before', caption: 'Vỉa hè bị chiếm dụng kinh doanh', uploadedAt: '2026-07-26T14:10:00+07:00' },
    ],
    events: [
      { id: 'ev-10', status: 'new', title: 'Tạo phản ánh', actor: 'Người dân', actorRole: 'CITIZEN', timestamp: '2026-07-26T14:10:00+07:00' },
      { id: 'ev-11', status: 'accepted', title: 'Tiếp nhận nhiệm vụ', actor: 'Quản trị viên', actorRole: 'ADMIN', timestamp: '2026-07-26T16:00:00+07:00' },
      { id: 'ev-12', status: 'rework', title: 'Yêu cầu xử lý lại', actor: 'Người báo cáo', actorRole: 'CITIZEN', note: 'Chỉ thu dọn tạm thời trong lúc nhắc nhở, sau 1 tiếng lại dọn bàn ghế ra.', timestamp: '2026-07-28T12:25:00+07:00' },
    ],
    messages: [
      { id: 'msg-10', actorName: 'Lê Hoàng M', actorRole: 'CITIZEN', body: 'Đề nghị lực lượng trật tự lập biên bản nhắc nhở kiên quyết.', createdAt: '2026-07-28T13:00:00+07:00' },
    ],
  },
  'report-via-he': {
    id: 'report-via-he',
    code: 'HN-2026-00118',
    title: 'Vỉa hè bong gạch gãy sụt gần cổng trường học',
    description: 'Đoạn vỉa hè khoảng 5m bị sụt lún gạch lát, nhiều góc sắc nhọn nhô lên gây nguy hiểm cho học sinh và người già đi bộ.',
    category: { code: 'ROADS', name: 'Đường, vỉa hè', color: '#D97736' },
    status: 'accepted',
    priority: 'medium',
    ward: 'Ba Đình',
    address: 'Phố Giảng Võ, Phường Ba Đình, Hà Nội',
    coordinates: [105.819, 21.029],
    interestCount: 24,
    isInterested: false,
    isVerified: true,
    submittedAt: '2026-07-27T09:00:00+07:00',
    updatedAt: '2026-07-27T14:30:00+07:00',
    dueAt: '2026-08-02T17:00:00+07:00',
    assignedDepartment: 'Phòng Hạ tầng Giao thông Ba Đình',
    coverImage: '/report-images/roads.svg',
    images: [
      { id: 'img-20', url: '/report-images/roads.svg', kind: 'before', caption: 'Mặt vỉa hè nhấp nhô bong tróc', uploadedAt: '2026-07-27T09:00:00+07:00' },
    ],
    events: [
      { id: 'ev-20', status: 'new', title: 'Tạo phản ánh', actor: 'Người dân', actorRole: 'CITIZEN', timestamp: '2026-07-27T09:00:00+07:00' },
      { id: 'ev-21', status: 'accepted', title: 'Phê duyệt tiếp nhận', actor: 'Quản trị viên', actorRole: 'ADMIN', note: 'Chờ phân công nhóm lát đường.', timestamp: '2026-07-27T14:30:00+07:00' },
    ],
    messages: [],
  },
  'admin-1': {
    id: 'admin-1',
    code: 'HN-2026-00137',
    title: 'Ổ gà lớn nguy hiểm tại nút giao Láng Hạ - Thái Hà',
    description: 'Hố rãnh sâu nguy hiểm giáp vạch sang đường cho người đi bộ, xe máy va đập mạnh khi lưu thông ban đêm.',
    category: { code: 'ROADS', name: 'Đường, vỉa hè', color: '#D97736' },
    status: 'new',
    priority: 'urgent',
    ward: 'Ba Đình',
    address: 'Nút giao Láng Hạ - Thái Hà, Hà Nội',
    coordinates: [105.815, 21.018],
    interestCount: 36,
    isInterested: false,
    isVerified: true,
    submittedAt: '2026-07-31T08:10:00+07:00',
    updatedAt: '2026-07-31T08:10:00+07:00',
    coverImage: '/report-images/roads.svg',
    images: [
      { id: 'img-30', url: '/report-images/roads.svg', kind: 'before', caption: 'Hiện trạng vết nứt ổ gà rộng', uploadedAt: '2026-07-31T08:10:00+07:00' },
    ],
    events: [
      { id: 'ev-30', status: 'new', title: 'Tạo phản ánh mới', actor: 'Người dân', actorRole: 'CITIZEN', timestamp: '2026-07-31T08:10:00+07:00' },
    ],
    messages: [],
  },
};

const formatDate = (iso: string) => {
  try {
    return new Intl.DateTimeFormat('vi-VN', {
      dateStyle: 'medium',
      timeStyle: 'short',
      timeZone: 'Asia/Bangkok',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
};

type DetailTab = 'overview' | 'timeline' | 'images' | 'messages';

export function ReportDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [activeTab, setActiveTab] = useState<DetailTab>('overview');
  const [newMessage, setNewMessage] = useState('');

  // Find report or construct fallback from syncedReportService / mock Database / initialMapReports
  const baseReport = useMemo((): DetailedReportData => {
    const syncedList: SyncedReport[] = syncedReportService.getReports();
    const syncedMatch = syncedList.find((r) => r.id === id || r.code === id);
    if (syncedMatch) {
      const isFollowed = syncedReportService.isReportFollowed(syncedMatch.id) || syncedMatch.isInterested;
      return {
        id: syncedMatch.id,
        code: syncedMatch.code,
        title: syncedMatch.title,
        description: syncedMatch.description,
        category: { code: syncedMatch.categoryCode || 'CAT', name: syncedMatch.category, color: syncedMatch.categoryColor || '#D97736' },
        status: syncedMatch.status,
        priority: syncedMatch.priority,
        ward: syncedMatch.ward,
        address: syncedMatch.address,
        coordinates: [syncedMatch.coordinates.lng, syncedMatch.coordinates.lat] as [number, number],
        interestCount: syncedMatch.interestCount,
        isInterested: Boolean(isFollowed),
        isVerified: true,
        submittedAt: syncedMatch.submittedAt,
        updatedAt: syncedMatch.updatedAt,
        dueAt: syncedMatch.dueDate || '2026-08-20T17:30:00+07:00',
        assignedDepartment: syncedMatch.assignedDept || `Đơn vị Quản lý Đô thị Quận`,
        assignedStaff: syncedMatch.assignedStaff,
        coverImage: syncedMatch.image,
        images: [
          {
            id: `img-${syncedMatch.id}-before`,
            url: syncedMatch.image,
            kind: 'before' as const,
            caption: 'Ảnh hiện trạng tiếp nhận',
            uploadedAt: syncedMatch.submittedAt,
          },
          ...(syncedMatch.afterImage
            ? [
                {
                  id: `img-${syncedMatch.id}-after`,
                  url: syncedMatch.afterImage,
                  kind: 'after' as const,
                  caption: 'Ảnh nghiệm thu hoàn thành',
                  uploadedAt: syncedMatch.updatedAt,
                },
              ]
            : []),
        ],
        events: (syncedMatch.timeline || []).map((t, idx) => ({
          id: t.id || `ev-${idx}`,
          status: (t.type === 'submitted' ? 'new' : t.type === 'accepted' ? 'accepted' : t.type === 'in_progress' ? 'in_progress' : 'completed') as ReportStatus,
          title: t.type === 'submitted' ? 'Tạo phản ánh mới' : t.type === 'accepted' ? 'Tiếp nhận & Phân công' : t.type === 'in_progress' ? 'Tiến hành xử lý' : 'Nghiệm thu hoàn thành',
          actor: t.actorName || 'Cán bộ quản lý',
          actorRole: (t.actorRole || 'ADMIN') as 'CITIZEN' | 'STAFF' | 'ADMIN',
          note: t.note,
          timestamp: t.createdAt,
        })),
        messages: (syncedMatch.fieldNotes || []).map((fn) => ({
          id: fn.id,
          actorName: fn.author,
          actorRole: (fn.type === 'system' ? 'ADMIN' : 'STAFF') as 'CITIZEN' | 'STAFF' | 'ADMIN',
          body: fn.text,
          createdAt: fn.timestamp,
        })),
      };
    }

    if (id && mockDatabase[id]) {
      return mockDatabase[id];
    }
    const mapMatch = initialMapReports.find((r) => r.id === id || r.code === id);
    if (mapMatch) {
      return {
        id: mapMatch.id,
        code: mapMatch.code,
        title: mapMatch.title,
        description: mapMatch.summary,
        category: { code: mapMatch.category.code, name: mapMatch.category.name, color: mapMatch.category.color },
        status: mapMatch.status,
        priority: mapMatch.priority,
        ward: mapMatch.ward,
        address: mapMatch.address,
        coordinates: [mapMatch.publicLocation.lng, mapMatch.publicLocation.lat] as [number, number],
        interestCount: mapMatch.interestCount,
        isInterested: mapMatch.isInterested,
        isVerified: mapMatch.isVerified,
        submittedAt: mapMatch.updatedAt,
        updatedAt: mapMatch.updatedAt,
        dueAt: '2026-08-15T17:30:00+07:00',
        assignedDepartment: `Đơn vị Quản lý Hạ tầng Phường ${mapMatch.ward}`,
        assignedStaff: 'Cán bộ Nguyễn Văn Bình',
        coverImage: mapMatch.coverImage?.url || 'https://images.unsplash.com/photo-1517649763962-0c623266010b?auto=format&fit=crop&w=800&q=80',
        images: mapMatch.images.map((img) => ({
          id: img.id,
          url: img.url,
          kind: img.stage === 'after' ? ('after' as const) : img.stage === 'progress' ? ('progress' as const) : ('before' as const),
          caption: img.alt,
          uploadedAt: img.createdAt,
        })),
        events: mapMatch.events.map((ev) => ({
          id: ev.id,
          status: (ev.label === 'Đã tiếp nhận' ? 'accepted' : ev.label === 'Đang xử lý' ? 'in_progress' : 'new') as ReportStatus,
          title: ev.label,
          actor: ev.actorRole === 'ADMIN' ? 'Quản trị viên' : ev.actorRole === 'STAFF' ? 'Cán bộ hiện trường' : 'Người dân',
          actorRole: ev.actorRole,
          note: ev.detail,
          timestamp: ev.occurredAt,
        })),
        messages: mapMatch.messages.map((msg) => ({
          id: msg.id,
          actorName: msg.author,
          actorRole: msg.authorRole,
          body: msg.content,
          createdAt: msg.createdAt,
        })),
      };
    }
    // Fallback dynamic entry
    const cleanId = id || 'report-nguyen-trai';
    return {
      id: cleanId,
      code: `HN-2026-${cleanId.replace(/[^0-9]/g, '').padStart(5, '0') || '00124'}`,
      title: 'Điểm ngập sâu sau mưa tại khu vực đô thị',
      description: 'Phản ánh hạ tầng đô thị ghi nhận từ người dân địa phương. Thông tin chi tiết được xác minh bởi đơn vị quản lý.',
      category: { code: 'DRAINAGE', name: 'Thoát nước', color: '#357CA5' },
      status: 'in_progress' as ReportStatus,
      priority: 'high' as ReportPriority,
      ward: 'Thanh Xuân',
      address: 'Khu vực phường Thanh Xuân, Hà Nội',
      coordinates: [105.814, 21.003] as [number, number],
      interestCount: 42,
      isInterested: false,
      isVerified: true,
      submittedAt: '2026-07-28T09:00:00+07:00',
      updatedAt: '2026-07-29T10:00:00+07:00',
      coverImage: '/report-images/drainage.svg',
      images: [
        { id: 'img-fb1', url: '/report-images/drainage.svg', kind: 'before' as const, caption: 'Ảnh chụp hiện trạng', uploadedAt: '2026-07-28T09:00:00+07:00' },
      ],
      events: [
        { id: 'ev-fb1', status: 'new' as ReportStatus, title: 'Khởi tạo phản ánh', actor: 'Người dân', actorRole: 'CITIZEN' as const, timestamp: '2026-07-28T09:00:00+07:00' },
        { id: 'ev-fb2', status: 'in_progress' as ReportStatus, title: 'Tiếp nhận xử lý', actor: 'Quản trị viên', actorRole: 'ADMIN' as const, timestamp: '2026-07-29T10:00:00+07:00' },
      ],
      messages: [],
    };
  }, [id]);

  const [reportState, setReportState] = useState(baseReport);
  const [isSubmittingMessage, setIsSubmittingMessage] = useState(false);

  // Interest toggle with optimistic update (SRS UC-21)
  const handleToggleInterest = () => {
    const res = syncedReportService.toggleInterest(reportState.id, user?.fullName || 'Người dân');
    if (res) {
      setReportState((prev) => ({
        ...prev,
        isInterested: res.isInterested,
        interestCount: res.interestCount,
      }));
    } else {
      const nextInterested = !reportState.isInterested;
      const nextCount = Math.max(0, reportState.interestCount + (nextInterested ? 1 : -1));

      setReportState((prev) => ({
        ...prev,
        isInterested: nextInterested,
        interestCount: nextCount,
      }));
    }
  };

  // Add Message (SRS UC-23)
  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || isSubmittingMessage) return;

    setIsSubmittingMessage(true);
    const createdMsg = {
      id: `msg-${Date.now()}`,
      actorName: user?.fullName || 'Người dùng',
      actorRole: (user?.role || 'CITIZEN') as 'CITIZEN' | 'STAFF' | 'ADMIN',
      body: newMessage.trim(),
      createdAt: new Date().toISOString(),
    };

    setTimeout(() => {
      setReportState((prev) => ({
        ...prev,
        messages: [...prev.messages, createdMsg],
      }));
      setNewMessage('');
      setIsSubmittingMessage(false);
    }, 200);
  };

  return (
    <main className="portal-page portal-page--soft">
      {/* Top Header Navigation */}
      <header className="portal-header">
        <div className="portal-header__left">
          <Button variant="ghost" onClick={() => navigate(-1)} className="back-btn">
            ← Quay lại
          </Button>
          <Link className="portal-brand" to={ROUTES.HOME}>
            <LogoMark />
            <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.15 }}>
              <strong style={{ color: '#0f172a', fontSize: '1.05rem', fontWeight: 800 }}>HANOI GUARD</strong>
              <small style={{ color: '#059669', fontSize: '0.68rem', fontWeight: 700 }}>Make Ha Noi Better</small>
            </div>
          </Link>
        </div>
        <div className="portal-header__title">
          <p className="eyebrow">Chi tiết phản ánh hạ tầng</p>
          <h1>Mã {reportState.code}</h1>
        </div>
        <div className="portal-header__actions" style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <NotificationCenter />
          <Link
            className="button-link"
            to={`${ROUTES.HOME}?reportId=${reportState.id}`}
          >
            🗺️ Xem trên bản đồ
          </Link>
        </div>
      </header>

      {/* Main Container */}
      <div className="report-detail-wrapper">
        {/* Hero Card */}
        <article className="report-detail-hero">
          <div className="report-detail-hero__media">
            <img src={reportState.coverImage} alt={`Hiện trạng ${reportState.title}`} />
            <span className="category-tag" style={{ background: reportState.category.color }}>
              {reportState.category.name}
            </span>
          </div>

          <div className="report-detail-hero__content">
            <div className="meta-badges">
              <span className={`status-pill status-pill--${reportState.status}`}>
                {REPORT_STATUS_META[reportState.status]?.label || reportState.status}
              </span>
              <span className={`priority-label priority-label--${reportState.priority}`}>
                {REPORT_PRIORITY_META[reportState.priority]?.label || reportState.priority}
              </span>
              {reportState.isVerified && (
                <span className="verified-badge" title="Đã xác minh bởi chính quyền">
                  ✓ Đã xác minh
                </span>
              )}
            </div>

            <h1 className="report-detail-title">{reportState.title}</h1>

            <p className="report-detail-location">
              📍 <strong>{reportState.address}</strong> ({reportState.ward})
            </p>

            <div className="report-detail-quick-stats">
              <div>
                <small>Thời gian gửi</small>
                <strong>{formatDate(reportState.submittedAt)}</strong>
              </div>
              <div>
                <small>Cập nhật gần nhất</small>
                <strong>{formatDate(reportState.updatedAt)}</strong>
              </div>
              <div>
                <small>Đồng quan điểm</small>
                <strong>{reportState.interestCount} người</strong>
              </div>
            </div>

            {/* Interest CTA */}
            <div className="interest-cta-row">
              <Button
                variant={reportState.isInterested ? 'secondary' : 'primary'}
                className={`interest-btn ${reportState.isInterested ? 'is-active' : ''}`}
                onClick={handleToggleInterest}
              >
                {reportState.isInterested ? '✓ Đã đồng quan điểm' : '🙋 Tôi cũng gặp vấn đề này'}
                <span className="interest-count-pill">{reportState.interestCount}</span>
              </Button>
              <small className="interest-hint">
                {reportState.isInterested
                  ? 'Bạn đã bày tỏ sự quan tâm đến vấn đề này.'
                  : 'Bấm để tăng mức độ ưu tiên xử lý cho phản ánh này.'}
              </small>
            </div>
          </div>
        </article>

        {/* Tab Navigation (SRS FR-STORY-004) */}
        <nav className="detail-tabs" role="tablist" aria-label="Nội dung phản ánh">
          <button
            role="tab"
            aria-selected={activeTab === 'overview'}
            className={activeTab === 'overview' ? 'is-active' : ''}
            onClick={() => setActiveTab('overview')}
          >
            📋 Tổng quan
          </button>
          <button
            role="tab"
            aria-selected={activeTab === 'timeline'}
            className={activeTab === 'timeline' ? 'is-active' : ''}
            onClick={() => setActiveTab('timeline')}
          >
            ⏱️ Tiến độ xử lý ({reportState.events.length})
          </button>
          <button
            role="tab"
            aria-selected={activeTab === 'images'}
            className={activeTab === 'images' ? 'is-active' : ''}
            onClick={() => setActiveTab('images')}
          >
            🖼️ Hình ảnh ({reportState.images.length})
          </button>
          <button
            role="tab"
            aria-selected={activeTab === 'messages'}
            className={activeTab === 'messages' ? 'is-active' : ''}
            onClick={() => setActiveTab('messages')}
          >
            💬 Trao đổi ({reportState.messages.length})
          </button>
        </nav>

        {/* Tab Panel Content */}
        <section className="detail-tab-body">
          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="tab-pane tab-pane--overview">
              <div className="pane-section">
                <h3>Mô tả chi tiết vấn đề</h3>
                <p className="description-text">{reportState.description}</p>
              </div>

              <div className="pane-grid">
                <div className="pane-card">
                  <h4>Đơn vị & Nhân viên tiếp nhận</h4>
                  <dl className="fact-list">
                    <div>
                      <dt>Đơn vị phụ trách</dt>
                      <dd>{reportState.assignedDepartment || 'Đang cập nhật'}</dd>
                    </div>
                    <div>
                      <dt>Nhân viên xử lý</dt>
                      <dd>{reportState.assignedStaff || 'Chờ phân công'}</dd>
                    </div>
                    {reportState.dueAt && (
                      <div>
                        <dt>Thời hạn SLA dự kiến</dt>
                        <dd className="due-highlight">{formatDate(reportState.dueAt)}</dd>
                      </div>
                    )}
                  </dl>
                </div>

                <div className="pane-card">
                  <h4>Tọa độ & Địa giới hành chính</h4>
                  <dl className="fact-list">
                    <div>
                      <dt>Phường / Quận</dt>
                      <dd>{reportState.ward}</dd>
                    </div>
                    <div>
                      <dt>Tọa độ GeoJSON</dt>
                      <dd>{reportState.coordinates[1].toFixed(4)}° N, {reportState.coordinates[0].toFixed(4)}° E</dd>
                    </div>
                  </dl>
                  <Link
                    to={`${ROUTES.HOME}?reportId=${reportState.id}&lat=${reportState.coordinates[1]}&lng=${reportState.coordinates[0]}&zoom=16`}
                    className="button-link button-link--outline full-width-link"
                  >
                    Xem vị trí chính xác trên bản đồ →
                  </Link>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: TIMELINE */}
          {activeTab === 'timeline' && (
            <div className="tab-pane tab-pane--timeline">
              <h3>Nhật ký tiến độ và lịch sử xử lý</h3>
              <div className="timeline-stepper">
                {reportState.events.map((ev, idx) => (
                  <div key={ev.id} className="timeline-item">
                    <div className="timeline-marker">
                      <span className={`status-dot status-dot--${ev.status}`} />
                      {idx < reportState.events.length - 1 && <span className="timeline-line" />}
                    </div>
                    <div className="timeline-content">
                      <div className="timeline-header">
                        <strong>{ev.title}</strong>
                        <span className="event-time">{formatDate(ev.timestamp)}</span>
                      </div>
                      <div className="timeline-actor">
                        <span className={`actor-badge actor-badge--${ev.actorRole}`}>
                          {ev.actorRole === 'CITIZEN' ? 'Người dân' : ev.actorRole === 'STAFF' ? 'Nhân viên' : 'Quản trị viên'}
                        </span>
                        <span>{ev.actor}</span>
                      </div>
                      {ev.note && <p className="event-note">{ev.note}</p>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: IMAGES */}
          {activeTab === 'images' && (
            <div className="tab-pane tab-pane--images">
              <h3>Thư viện ảnh hiện trường</h3>
              {reportState.images.length ? (
                <div className="image-gallery-grid">
                  {reportState.images.map((img) => (
                    <figure key={img.id} className="gallery-card">
                      <img src={img.url} alt={img.caption || 'Ảnh minh họa'} />
                      <figcaption>
                        <span className={`kind-tag kind-tag--${img.kind}`}>
                          {img.kind === 'before' ? 'Ảnh ban đầu' : img.kind === 'progress' ? 'Ảnh thi công' : 'Ảnh kết quả'}
                        </span>
                        <p>{img.caption}</p>
                        <small>{formatDate(img.uploadedAt)}</small>
                      </figcaption>
                    </figure>
                  ))}
                </div>
              ) : (
                <p className="empty-text">Chưa có ảnh nào được tải lên.</p>
              )}
            </div>
          )}

          {/* TAB 4: MESSAGES */}
          {activeTab === 'messages' && (
            <div className="tab-pane tab-pane--messages">
              <h3>Kênh trao đổi & thông tin bổ sung</h3>
              <div className="message-list">
                {reportState.messages.length ? (
                  reportState.messages.map((msg) => (
                    <div key={msg.id} className="message-bubble">
                      <div className="message-header">
                        <strong>{msg.actorName}</strong>
                        <span className={`actor-badge actor-badge--${msg.actorRole}`}>
                          {msg.actorRole === 'CITIZEN' ? 'Người dân' : msg.actorRole === 'STAFF' ? 'Nhân viên' : 'Admin'}
                        </span>
                        <span className="msg-time">{formatDate(msg.createdAt)}</span>
                      </div>
                      <p className="msg-body">{msg.body}</p>
                    </div>
                  ))
                ) : (
                  <p className="empty-text">Chưa có trao đổi nào. Hãy để lại tin nhắn nếu bạn có thêm thông tin về sự việc này.</p>
                )}
              </div>

              {/* Add message form */}
              <form className="message-form" onSubmit={handleSendMessage}>
                <label className="field">
                  <span>Thêm trao đổi mới</span>
                  <textarea
                    rows={3}
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder="Nhập ghi chú hoặc cập nhật thêm thông tin về điểm phản ánh..."
                    maxLength={500}
                  />
                </label>
                <div className="form-actions">
                  <small>{newMessage.length}/500 ký tự</small>
                  <Button type="submit" disabled={!newMessage.trim() || isSubmittingMessage}>
                    Gửi trao đổi
                  </Button>
                </div>
              </form>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
