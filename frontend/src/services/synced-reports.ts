import type {
  CategorySummary,
  ReportAllowedAction,
  ReportEvent,
  ReportImage,
  ReportMessage,
  ReportPriority,
  ReportStatus,
  StoryReport,
} from '@/types/report.types';
import { initialMapReports, mapCategories } from './mock/map.mock';

export interface SyncedReport {
  id: string;
  code: string;
  title: string;
  description: string;
  address: string;
  district: string;
  ward: string;
  category: string;
  categoryCode?: string;
  categoryColor?: string;
  categoryIcon?: string;
  status: ReportStatus;
  priority: ReportPriority;
  interestCount: number;
  isInterested?: boolean;
  version: number;
  image: string;
  afterImage?: string;
  submittedAt: string;
  updatedAt: string;
  citizenName: string;
  citizenPhone: string;
  citizenEmail?: string;
  assignedStaff?: string;
  assignedStaffId?: string;
  assignedDept?: string;
  dueDate?: string;
  progress: number;
  checkInLocation?: string;
  checkedInAt?: string;
  rejectionReason?: string;
  coordinates: { lat: number; lng: number };
  fieldNotes: Array<{
    id: string;
    timestamp: string;
    author: string;
    text: string;
    type?: 'system' | 'gps' | 'note' | 'photo';
  }>;
  timeline: Array<{
    id: string;
    type: string;
    actorName: string;
    actorRole: string;
    note: string;
    createdAt: string;
  }>;
}

export interface CitizenNotification {
  id: string;
  reportId: string;
  reportCode: string;
  reportTitle: string;
  type: 'approved' | 'rejected' | 'in_progress' | 'completed';
  title: string;
  message: string;
  createdAt: string;
  isRead: boolean;
  targetCitizenEmail?: string;
  targetCitizenName?: string;
}

const STORAGE_KEY = 'make_hanoi_better:synced_reports_v4';
const NOTIFICATIONS_STORAGE_KEY = 'make_hanoi_better:citizen_notifications_v1';
const FOLLOWED_STORAGE_KEY = 'make_hanoi_better:followed_report_ids_v1';

function getInitialReports(): SyncedReport[] {
  return initialMapReports.map((r, index) => {
    const isProgress = r.status === 'in_progress';
    const isCompleted = r.status === 'completed';
    const isAccepted = r.status === 'accepted';
    const isRework = r.status === 'rework';

    let district = 'Hoàn Kiếm';
    if (r.address.includes('Ba Đình')) district = 'Ba Đình';
    else if (r.address.includes('Cầu Giấy')) district = 'Cầu Giấy';
    else if (r.address.includes('Thanh Xuân')) district = 'Thanh Xuân';
    else if (r.address.includes('Hai Bà Trưng')) district = 'Hai Bà Trưng';
    else if (r.address.includes('Hà Đông')) district = 'Hà Đông';
    else if (r.address.includes('Bắc Từ Liêm')) district = 'Bắc Từ Liêm';
    else if (r.address.includes('Đống Đa')) district = 'Đống Đa';

    const citizenMsg = r.messages?.find((m) => m.authorRole === 'CITIZEN');
    const citizenName = citizenMsg?.author ? citizenMsg.author.split('(')[0].trim() : 'Trần Thị Mai';

    const coverUrl = r.coverImage?.url || 'https://images.unsplash.com/photo-1517649763962-0c623266010b?auto=format&fit=crop&w=800&q=80';

    return {
      id: r.id,
      code: r.code,
      title: r.title,
      description: r.summary,
      address: r.address,
      district,
      ward: r.ward,
      category: r.category.name,
      categoryCode: r.category.code || r.category.id,
      categoryColor: r.category.color,
      categoryIcon: r.category.icon,
      status: r.status,
      priority: r.priority,
      interestCount: r.interestCount,
      isInterested: false,
      version: r.version,
      image: coverUrl,
      afterImage: isCompleted ? 'https://images.unsplash.com/photo-1590486803833-1c5dc8ddd4c8?auto=format&fit=crop&w=800&q=80' : undefined,
      submittedAt: r.updatedAt,
      updatedAt: r.updatedAt,
      citizenName,
      citizenPhone: `09${Math.floor(10000000 + (index * 1234567) % 90000000)}`,
      citizenEmail: 'citizen@hanoi.gov.vn',
      assignedStaff: (isProgress || isAccepted || isRework) ? 'Cán bộ Nguyễn Văn Bình' : undefined,
      assignedStaffId: (isProgress || isAccepted || isRework) ? 'staff-1' : undefined,
      assignedDept: (isProgress || isAccepted || isRework) ? 'Ban Quản lý Hạ tầng & Trật tự Đô thị Hà Nội' : undefined,
      dueDate: isProgress ? '2026-08-18T18:00:00+07:00' : isAccepted ? '2026-08-19T17:00:00+07:00' : undefined,
      progress: isCompleted ? 100 : isProgress ? 55 : isRework ? 40 : isAccepted ? 15 : 0,
      checkInLocation: isProgress ? `${r.publicLocation.lat.toFixed(4)}, ${r.publicLocation.lng.toFixed(4)} (GPS Độ chính xác 3m)` : undefined,
      checkedInAt: isProgress ? '08:30 - 14/08/2026' : undefined,
      coordinates: { lat: r.publicLocation.lat, lng: r.publicLocation.lng },
      fieldNotes: [
        {
          id: `fn-${r.id}-1`,
          timestamp: '08:00 - 14/08/2026',
          author: 'Hệ thống HANOI GUARD',
          text: 'Quản trị viên đã tiếp nhận và phân công nhiệm vụ cho cán bộ phụ trách địa bàn.',
          type: 'system',
        },
        ...(isProgress
          ? [
              {
                id: `fn-${r.id}-2`,
                timestamp: '08:30 - 14/08/2026',
                author: 'Cán bộ Nguyễn Văn Bình',
                text: `📍 Check-in GPS tại hiện trường: ${r.address}. Bắt đầu triển khai xử lý.`,
                type: 'gps' as const,
              },
            ]
          : []),
      ],
      timeline: (r.events || []).map((e) => ({
        id: e.id,
        type: e.label,
        actorName: e.actorRole === 'STAFF' ? 'Cán bộ Nguyễn Văn Bình' : e.actorRole === 'ADMIN' ? 'Quản trị viên' : citizenName,
        actorRole: e.actorRole,
        note: e.detail || 'Cập nhật tiến độ xử lý hiện trường.',
        createdAt: e.occurredAt,
      })),
    };
  });
}

function getInitialNotifications(): CitizenNotification[] {
  return [
    {
      id: 'notif-1',
      reportId: 'report-dotruocngo',
      reportCode: 'HN-2026-00101',
      reportTitle: 'Ô tô đỗ chắn toàn bộ lối đi ngõ dân sinh',
      type: 'approved',
      title: 'Phản ánh [HN-2026-00101] đã được phê duyệt!',
      message: 'Quản trị viên đã phê duyệt và điều phối Đội CSGT - Trật tự Ba Đình tiếp nhận xử lý. Phản ánh đã được công khai trên bản đồ đô thị.',
      createdAt: new Date(Date.now() - 3600000 * 2).toISOString(),
      isRead: false,
    },
    {
      id: 'notif-2',
      reportId: 'rep-hn-04',
      reportCode: 'HN-2026-00104',
      reportTitle: 'Hố ga mất nắp nguy hiểm trên vỉa hè',
      type: 'completed',
      title: 'Sự cố [HN-2026-00104] đã hoàn thành nghiệm thu!',
      message: 'Cán bộ hiện trường đã lắp đặt nắp đậy gang mới an toàn và hoàn tất dọn dẹp hiện trường.',
      createdAt: new Date(Date.now() - 3600000 * 5).toISOString(),
      isRead: true,
    },
  ];
}

class SyncedReportManager {
  private listeners: Array<() => void> = [];

  public getReports(): SyncedReport[] {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (e) {
      console.error('Error loading reports from localStorage:', e);
    }
    const defaults = getInitialReports();
    this.saveReports(defaults);
    return defaults;
  }

  private saveReports(reports: SyncedReport[]) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(reports));
    } catch (e) {
      console.error('Error saving reports to localStorage:', e);
    }
    this.notify();
  }

  public getNotifications(citizenFilter?: string): CitizenNotification[] {
    try {
      const stored = localStorage.getItem(NOTIFICATIONS_STORAGE_KEY);
      if (stored) {
        const parsed: CitizenNotification[] = JSON.parse(stored);
        if (!citizenFilter) return parsed;
        const term = citizenFilter.toLowerCase();
        return parsed.filter(
          (n) =>
            !n.targetCitizenEmail ||
            n.targetCitizenEmail.toLowerCase().includes(term) ||
            (n.targetCitizenName && n.targetCitizenName.toLowerCase().includes(term))
        );
      }
    } catch (e) {
      console.error('Error loading notifications:', e);
    }
    const initial = getInitialNotifications();
    this.saveNotifications(initial);
    return initial;
  }

  private saveNotifications(notifications: CitizenNotification[]) {
    try {
      localStorage.setItem(NOTIFICATIONS_STORAGE_KEY, JSON.stringify(notifications));
    } catch (e) {
      console.error('Error saving notifications:', e);
    }
    this.notify();
  }

  public getUnreadNotificationCount(citizenFilter?: string): number {
    const list = this.getNotifications(citizenFilter);
    return list.filter((n) => !n.isRead).length;
  }

  public markAsRead(id: string): void {
    const list = this.getNotifications();
    const next = list.map((n) => (n.id === id ? { ...n, isRead: true } : n));
    this.saveNotifications(next);
  }

  public markAllAsRead(): void {
    const list = this.getNotifications();
    const next = list.map((n) => ({ ...n, isRead: true }));
    this.saveNotifications(next);
  }

  public addNotification(payload: Omit<CitizenNotification, 'id' | 'createdAt' | 'isRead'>): CitizenNotification {
    const list = this.getNotifications();
    const newNotif: CitizenNotification = {
      id: `notif-${Date.now()}-${Math.random().toString(36).substring(7)}`,
      ...payload,
      createdAt: new Date().toISOString(),
      isRead: false,
    };
    const next = [newNotif, ...list];
    this.saveNotifications(next);
    return newNotif;
  }

  public addReport(newReport: Omit<SyncedReport, 'id' | 'code' | 'version' | 'submittedAt' | 'updatedAt' | 'fieldNotes' | 'timeline' | 'interestCount' | 'progress'>): SyncedReport {
    const current = this.getReports();
    const id = `rep-guest-${Date.now()}`;
    const codeNum = String(current.length + 101).padStart(5, '0');
    const code = `HN-2026-${codeNum}`;
    const nowStr = new Date().toISOString();

    const fullReport: SyncedReport = {
      ...newReport,
      id,
      code,
      status: 'new', // Starts in 'new' status -> Requires Admin approval before appearing on map
      version: 1,
      interestCount: 1,
      progress: 0,
      submittedAt: nowStr,
      updatedAt: nowStr,
      fieldNotes: [
        {
          id: `fn-${id}-1`,
          timestamp: new Intl.DateTimeFormat('vi-VN', { dateStyle: 'short', timeStyle: 'short' }).format(new Date()),
          author: newReport.citizenName || 'Người dân Hà Nội',
          text: `Gửi phản ánh thành công. Đang chờ Quản trị viên tiếp nhận và phê duyệt lên bản đồ.`,
          type: 'system',
        },
      ],
      timeline: [
        {
          id: `evt-${id}-1`,
          type: 'submitted',
          actorName: newReport.citizenName || 'Người dân Hà Nội',
          actorRole: 'CITIZEN',
          note: 'Phản ánh mới được gửi lên hệ thống HANOI GUARD.',
          createdAt: nowStr,
        },
      ],
    };

    const updated = [fullReport, ...current];
    this.saveReports(updated);
    return fullReport;
  }

  public updateReport(id: string, patch: Partial<SyncedReport>, adminReason?: string): SyncedReport | null {
    const current = this.getReports();
    const index = current.findIndex((r) => r.id === id || r.code === id);
    if (index === -1) return null;

    const existing = current[index];
    const nowStr = new Date().toISOString();
    const timeFormatted = new Intl.DateTimeFormat('vi-VN', { dateStyle: 'short', timeStyle: 'short' }).format(new Date());

    const additionalNotes = [];
    const additionalTimeline = [];

    // Check status change and trigger notifications
    if (patch.status && patch.status !== existing.status) {
      if (patch.status === 'accepted') {
        additionalNotes.push({
          id: `fn-${id}-${Date.now()}`,
          timestamp: timeFormatted,
          author: 'Quản trị viên Đô Thị',
          text: `Đã phê duyệt tiếp nhận phản ánh. ${adminReason ? `Chỉ đạo: ${adminReason}` : ''}`,
          type: 'system' as const,
        });
        additionalTimeline.push({
          id: `evt-${id}-${Date.now()}`,
          type: 'accepted',
          actorName: 'Quản trị viên Đô Thị',
          actorRole: 'ADMIN',
          note: 'Phê duyệt tiếp nhận phản ánh và công khai lên bản đồ đô thị.',
          createdAt: nowStr,
        });

        // Trigger Notification for Citizen
        this.addNotification({
          reportId: existing.id,
          reportCode: existing.code,
          reportTitle: existing.title,
          type: 'approved',
          title: `Phản ánh [${existing.code}] đã được phê duyệt!`,
          message: `Quản trị viên đã phê duyệt phản ánh "${existing.title}". Phản ánh hiện đã được hiển thị công khai trên bản đồ sự cố đô thị Hà Nội.`,
          targetCitizenEmail: existing.citizenEmail,
          targetCitizenName: existing.citizenName,
        });
      } else if (patch.status === 'rejected') {
        const reasonText = adminReason || patch.rejectionReason || 'Không đủ điều kiện xác thực tại hiện trường hoặc trùng lặp.';
        additionalNotes.push({
          id: `fn-${id}-${Date.now()}`,
          timestamp: timeFormatted,
          author: 'Quản trị viên Đô Thị',
          text: `Từ chối phản ánh. Lý do: ${reasonText}`,
          type: 'system' as const,
        });
        additionalTimeline.push({
          id: `evt-${id}-${Date.now()}`,
          type: 'rejected',
          actorName: 'Quản trị viên Đô Thị',
          actorRole: 'ADMIN',
          note: `Từ chối phản ánh: ${reasonText}`,
          createdAt: nowStr,
        });

        // Trigger Notification for Citizen
        this.addNotification({
          reportId: existing.id,
          reportCode: existing.code,
          reportTitle: existing.title,
          type: 'rejected',
          title: `Phản ánh [${existing.code}] bị từ chối`,
          message: `Rất tiếc, phản ánh "${existing.title}" đã bị từ chối tiếp nhận. Lý do: ${reasonText}`,
          targetCitizenEmail: existing.citizenEmail,
          targetCitizenName: existing.citizenName,
        });
      }
    }

    const updatedReport: SyncedReport = {
      ...existing,
      ...patch,
      rejectionReason: patch.status === 'rejected' ? (adminReason || patch.rejectionReason || existing.rejectionReason) : undefined,
      updatedAt: nowStr,
      version: (existing.version || 1) + 1,
      fieldNotes: [...(existing.fieldNotes || []), ...additionalNotes],
      timeline: [...(existing.timeline || []), ...additionalTimeline],
    };

    current[index] = updatedReport;
    this.saveReports(current);
    return updatedReport;
  }

  public approveAndAssign(
    id: string,
    params: {
      staffName: string;
      staffId?: string;
      department: string;
      dueDate: string;
      priority?: ReportPriority;
      adminName?: string;
      note?: string;
    }
  ): SyncedReport | null {
    const current = this.getReports();
    const index = current.findIndex((r) => r.id === id || r.code === id);
    if (index === -1) return null;

    const existing = current[index];
    const nowStr = new Date().toISOString();
    const timeFormatted = new Intl.DateTimeFormat('vi-VN', { dateStyle: 'short', timeStyle: 'short' }).format(new Date());

    const newFieldNote = {
      id: `fn-${id}-${Date.now()}`,
      timestamp: timeFormatted,
      author: params.adminName || 'Quản trị viên Đô Thị',
      text: `Đã duyệt tiếp nhận phản ánh và phân công cho ${params.staffName} (${params.department}). Hạn hoàn thành: ${params.dueDate}. Ghi chú: ${params.note || 'Xử lý đúng quy trình.'}`,
      type: 'system' as const,
    };

    const newTimelineEvent = {
      id: `evt-${id}-${Date.now()}`,
      type: 'accepted',
      actorName: params.adminName || 'Quản trị viên Đô Thị',
      actorRole: 'ADMIN',
      note: `Phê duyệt tiếp nhận và giao nhiệm vụ cho ${params.staffName}.`,
      createdAt: nowStr,
    };

    const updatedReport: SyncedReport = {
      ...existing,
      status: 'accepted',
      priority: params.priority || existing.priority,
      assignedStaff: params.staffName,
      assignedStaffId: params.staffId || 'staff-1',
      assignedDept: params.department,
      dueDate: params.dueDate,
      progress: Math.max(existing.progress, 15),
      updatedAt: nowStr,
      version: (existing.version || 1) + 1,
      fieldNotes: [...(existing.fieldNotes || []), newFieldNote],
      timeline: [...(existing.timeline || []), newTimelineEvent],
    };

    current[index] = updatedReport;
    this.saveReports(current);

    // Notify citizen
    this.addNotification({
      reportId: existing.id,
      reportCode: existing.code,
      reportTitle: existing.title,
      type: 'approved',
      title: `Phản ánh [${existing.code}] đã được phê duyệt & phân công!`,
      message: `Quản trị viên đã tiếp nhận và giao nhiệm vụ cho ${params.staffName} (${params.department}). Phản ánh đã xuất hiện trên bản đồ công khai.`,
      targetCitizenEmail: existing.citizenEmail,
      targetCitizenName: existing.citizenName,
    });

    return updatedReport;
  }

  public checkInStaff(id: string, staffName: string, coords: { lat: number; lng: number }): SyncedReport | null {
    const current = this.getReports();
    const index = current.findIndex((r) => r.id === id || r.code === id);
    if (index === -1) return null;

    const existing = current[index];
    const nowStr = new Date().toISOString();
    const timeFormatted = new Intl.DateTimeFormat('vi-VN', { dateStyle: 'short', timeStyle: 'short' }).format(new Date());

    const newFieldNote = {
      id: `fn-${id}-${Date.now()}`,
      timestamp: timeFormatted,
      author: staffName,
      text: `📍 Check-in GPS tại hiện trường: ${coords.lat.toFixed(5)}, ${coords.lng.toFixed(5)} (Độ chính xác cao). Bắt đầu thi công / xử lý.`,
      type: 'gps' as const,
    };

    const newTimelineEvent = {
      id: `evt-${id}-${Date.now()}`,
      type: 'in_progress',
      actorName: staffName,
      actorRole: 'STAFF',
      note: 'Cán bộ hiện trường đã có mặt tại điểm phản ánh và bắt đầu xử lý sự cố.',
      createdAt: nowStr,
    };

    const updatedReport: SyncedReport = {
      ...existing,
      status: 'in_progress',
      checkInLocation: `${coords.lat.toFixed(5)}, ${coords.lng.toFixed(5)} (GPS Độ chính xác 3m)`,
      checkedInAt: timeFormatted,
      progress: Math.max(existing.progress, 40),
      updatedAt: nowStr,
      version: (existing.version || 1) + 1,
      fieldNotes: [...(existing.fieldNotes || []), newFieldNote],
      timeline: [...(existing.timeline || []), newTimelineEvent],
    };

    current[index] = updatedReport;
    this.saveReports(current);

    this.addNotification({
      reportId: existing.id,
      reportCode: existing.code,
      reportTitle: existing.title,
      type: 'in_progress',
      title: `Sự cố [${existing.code}] đang được thi công xử lý`,
      message: `${staffName} đã check-in GPS tại ${existing.address} và đang tiến hành khắc phục sự cố.`,
      targetCitizenEmail: existing.citizenEmail,
      targetCitizenName: existing.citizenName,
    });

    return updatedReport;
  }

  public addStaffNote(id: string, staffName: string, text: string, progress?: number): SyncedReport | null {
    const current = this.getReports();
    const index = current.findIndex((r) => r.id === id || r.code === id);
    if (index === -1) return null;

    const existing = current[index];
    const nowStr = new Date().toISOString();
    const timeFormatted = new Intl.DateTimeFormat('vi-VN', { dateStyle: 'short', timeStyle: 'short' }).format(new Date());

    const newFieldNote = {
      id: `fn-${id}-${Date.now()}`,
      timestamp: timeFormatted,
      author: staffName,
      text,
      type: 'note' as const,
    };

    const updatedReport: SyncedReport = {
      ...existing,
      progress: progress !== undefined ? progress : existing.progress,
      status: progress && progress >= 100 ? 'pending_confirmation' : existing.status === 'accepted' ? 'in_progress' : existing.status,
      updatedAt: nowStr,
      version: (existing.version || 1) + 1,
      fieldNotes: [...(existing.fieldNotes || []), newFieldNote],
    };

    current[index] = updatedReport;
    this.saveReports(current);
    return updatedReport;
  }

  public completeReportByStaff(id: string, staffName: string, afterImageUrl?: string, note?: string): SyncedReport | null {
    const current = this.getReports();
    const index = current.findIndex((r) => r.id === id || r.code === id);
    if (index === -1) return null;

    const existing = current[index];
    const nowStr = new Date().toISOString();
    const timeFormatted = new Intl.DateTimeFormat('vi-VN', { dateStyle: 'short', timeStyle: 'short' }).format(new Date());

    const newFieldNote = {
      id: `fn-${id}-${Date.now()}`,
      timestamp: timeFormatted,
      author: staffName,
      text: note || 'Đã hoàn thành khắc phục sự cố tại hiện trường. Đã tải lên ảnh nghiệm thu thực tế.',
      type: 'photo' as const,
    };

    const newTimelineEvent = {
      id: `evt-${id}-${Date.now()}`,
      type: 'completed',
      actorName: staffName,
      actorRole: 'STAFF',
      note: 'Đã hoàn thành thi công xử lý hiện trường, sẵn sàng để người dân & quản trị viên nghiệm thu.',
      createdAt: nowStr,
    };

    const updatedReport: SyncedReport = {
      ...existing,
      status: 'completed',
      progress: 100,
      afterImage: afterImageUrl || 'https://images.unsplash.com/photo-1590486803833-1c5dc8ddd4c8?auto=format&fit=crop&w=800&q=80',
      updatedAt: nowStr,
      version: (existing.version || 1) + 1,
      fieldNotes: [...(existing.fieldNotes || []), newFieldNote],
      timeline: [...(existing.timeline || []), newTimelineEvent],
    };

    current[index] = updatedReport;
    this.saveReports(current);

    this.addNotification({
      reportId: existing.id,
      reportCode: existing.code,
      reportTitle: existing.title,
      type: 'completed',
      title: `Sự cố [${existing.code}] đã hoàn thành nghiệm thu!`,
      message: `Cán bộ ${staffName} đã hoàn tất khắc phục sự cố tại ${existing.address}. Cảm ơn bạn đã đồng hành làm đẹp Thủ đô!`,
      targetCitizenEmail: existing.citizenEmail,
      targetCitizenName: existing.citizenName,
    });

    return updatedReport;
  }

  public completeStaffTask(id: string, staffName: string, afterImageUrl?: string, note?: string): SyncedReport | null {
    return this.completeReportByStaff(id, staffName, afterImageUrl, note);
  }

  public getFollowedReportIds(userKey?: string, userRole?: string): string[] {
    // If the logged in user is Admin or Staff, they do NOT follow citizen reports
    if (userRole === 'ADMIN' || userRole === 'STAFF') {
      return [];
    }
    const key = userKey ? `make_hanoi_better:followed_${userKey}` : FOLLOWED_STORAGE_KEY;
    try {
      const stored = localStorage.getItem(key);
      if (stored) return JSON.parse(stored);
    } catch {
      // fallback
    }
    return [];
  }

  public isReportFollowed(id: string, userKey?: string, userRole?: string): boolean {
    const followed = this.getFollowedReportIds(userKey, userRole);
    return followed.includes(id);
  }

  public toggleInterest(id: string, citizenName?: string, userKey?: string, userRole?: string): { isInterested: boolean; interestCount: number } | null {
    const current = this.getReports();
    const index = current.findIndex((r) => r.id === id || r.code === id);
    if (index === -1) return null;

    const existing = current[index];
    const followed = this.getFollowedReportIds(userKey, userRole);
    const currentlyFollowed = followed.includes(existing.id);
    const nextFollowedState = !currentlyFollowed;

    let nextFollowedList: string[];
    if (nextFollowedState) {
      nextFollowedList = Array.from(new Set([...followed, existing.id]));
    } else {
      nextFollowedList = followed.filter((item) => item !== existing.id);
    }

    const key = userKey ? `make_hanoi_better:followed_${userKey}` : FOLLOWED_STORAGE_KEY;
    try {
      localStorage.setItem(key, JSON.stringify(nextFollowedList));
    } catch (e) {
      console.error('Error saving followed reports:', e);
    }

    const nextCount = Math.max(0, existing.interestCount + (nextFollowedState ? 1 : -1));
    const nowStr = new Date().toISOString();
    const timeFormatted = new Intl.DateTimeFormat('vi-VN', { dateStyle: 'short', timeStyle: 'short' }).format(new Date());

    const additionalNotes = nextFollowedState
      ? [
          {
            id: `fn-interest-${id}-${Date.now()}`,
            timestamp: timeFormatted,
            author: citizenName || 'Người dân Hà Nội',
            text: `❤️ +1 Người dân đã bày tỏ đồng quan điểm và theo dõi tiến độ giải quyết vấn đề này.`,
            type: 'system' as const,
          },
        ]
      : [];

    const updatedReport: SyncedReport = {
      ...existing,
      interestCount: nextCount,
      isInterested: nextFollowedState,
      updatedAt: nowStr,
      version: (existing.version || 1) + 1,
      fieldNotes: [...(existing.fieldNotes || []), ...additionalNotes],
    };

    current[index] = updatedReport;
    this.saveReports(current);
    return { isInterested: nextFollowedState, interestCount: nextCount };
  }

  public getFollowedReports(userKey?: string, userRole?: string): SyncedReport[] {
    if (userRole === 'ADMIN' || userRole === 'STAFF') {
      return [];
    }
    const followedIds = this.getFollowedReportIds(userKey, userRole);
    const all = this.getReports();
    return all.filter((r) => followedIds.includes(r.id));
  }

  public getUserCreatedReports(citizenNameOrEmail?: string): SyncedReport[] {
    const all = this.getReports();
    if (!citizenNameOrEmail) {
      return all.filter((r) => r.citizenEmail?.includes('citizen') || r.id.startsWith('rep-guest-') || r.id === 'rep-hn-01' || r.id === 'rep-hn-03');
    }
    const term = citizenNameOrEmail.toLowerCase();
    return all.filter(
      (r) =>
        r.citizenEmail?.toLowerCase().includes(term) ||
        r.citizenName?.toLowerCase().includes(term) ||
        r.id.startsWith('rep-guest-')
    );
  }

  /**
   * Converts synced reports into StoryReports specifically for the PUBLIC MAP.
   * CRITICAL REQUIREMENT: Only approved reports (status in 'accepted', 'in_progress', 'pending_confirmation', 'completed', 'rework')
   * are displayed on the public map. 'new' (pending admin approval) and 'rejected' reports are NOT visible on the public map.
   */
  public toStoryReports(userRole?: string, userKey?: string): StoryReport[] {
    const list = this.getReports();
    const followedIds = this.getFollowedReportIds(userKey, userRole);

    // Map visibility rule: ONLY approved reports appear on the public map!
    const approvedStatuses: ReportStatus[] = ['accepted', 'in_progress', 'pending_confirmation', 'completed', 'rework'];
    const approvedReports = list.filter((r) => approvedStatuses.includes(r.status));

    return approvedReports.map((r) => {
      const isInterested = userRole === 'ADMIN' || userRole === 'STAFF' ? false : followedIds.includes(r.id);
      const matchingCat = mapCategories.find(
        (c) => c.name === r.category || c.code === r.categoryCode || c.id === r.categoryCode?.toLowerCase()
      );

      const catSummary: CategorySummary = matchingCat || {
        id: r.categoryCode?.toLowerCase() || `cat-${r.category}`,
        code: r.categoryCode || 'CAT_GENERAL',
        name: r.category,
        color: r.categoryColor || '#D97736',
        icon: r.categoryIcon || 'warning',
      };

      const images: ReportImage[] = [
        {
          id: `img-${r.id}-before`,
          url: r.image,
          thumbnailUrl: r.image,
          alt: r.title,
          stage: 'before',
          createdAt: r.submittedAt,
        },
        ...(r.afterImage
          ? [
              {
                id: `img-${r.id}-after`,
                url: r.afterImage,
                thumbnailUrl: r.afterImage,
                alt: 'Ảnh nghiệm thu sau xử lý',
                stage: 'after' as const,
                createdAt: r.updatedAt,
              },
            ]
          : []),
      ];

      const events: ReportEvent[] = (r.timeline || []).map((t, idx) => ({
        id: t.id || `evt-${r.id}-${idx}`,
        label: t.type === 'submitted' ? 'Ghi nhận phản ánh' : t.type === 'accepted' ? 'Đã tiếp nhận' : t.type === 'in_progress' ? 'Đang thi công' : 'Hoàn thành',
        detail: t.note,
        occurredAt: t.createdAt,
        actorRole: t.actorRole as never,
      }));

      const messages: ReportMessage[] = (r.fieldNotes || []).map((fn) => ({
        id: fn.id,
        author: fn.author,
        authorRole: fn.type === 'system' ? 'ADMIN' : 'STAFF',
        content: fn.text,
        createdAt: fn.timestamp,
        visibility: 'public',
      }));

      const allowedActions: ReportAllowedAction[] = ['add_interest', 'toggle_interest', 'send_message'];

      return {
        id: r.id,
        code: r.code,
        title: r.title,
        summary: r.description,
        address: r.address,
        ward: r.ward,
        publicLocation: { lat: r.coordinates.lat, lng: r.coordinates.lng },
        category: catSummary,
        priority: r.priority,
        status: r.status,
        interestCount: r.interestCount,
        isInterested,
        isVerified: true,
        version: r.version || 1,
        coverImage: {
          url: r.image,
          thumbnailUrl: r.image,
          alt: r.title,
        },
        images,
        events,
        messages,
        allowedActions,
        updatedAt: r.updatedAt,
      };
    });
  }

  public subscribe(listener: () => void): () => void {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }

  private notify() {
    for (const listener of this.listeners) {
      try {
        listener();
      } catch (err) {
        console.error('Error in synced report listener:', err);
      }
    }
  }
}

export const syncedReportService = new SyncedReportManager();
