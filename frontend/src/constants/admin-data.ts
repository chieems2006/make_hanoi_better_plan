export interface AuditLog {
  id: string;
  reportCode: string;
  action: string;
  actor: string;
  time: string;
  details: string;
}

export interface SlaItem {
  category: string;
  ward: string;
  limitHours: number;
}

export const MOCK_SLA_CONFIG: SlaItem[] = [
  { category: 'Đường, vỉa hè', ward: 'Tất cả Phường', limitHours: 24 },
  { category: 'Thoát nước', ward: 'Tất cả Phường', limitHours: 12 },
  { category: 'Vệ sinh', ward: 'Tất cả Phường', limitHours: 6 },
  { category: 'Cây xanh', ward: 'Tất cả Phường', limitHours: 48 },
  { category: 'Chiếu sáng', ward: 'Tất cả Phường', limitHours: 24 },
];

export const MOCK_AUDIT_LOGS: AuditLog[] = [
  {
    id: 'log-1',
    reportCode: 'HN-2026-00137',
    action: 'TIẾP NHẬN & TRIAGE',
    actor: 'Quản trị viên Vũ Hoàng Giang',
    time: '2026-08-20 08:30',
    details: 'Đã phê duyệt mức ưu tiên Rất Khẩn Cấp. Phường Láng Hạ.',
  },
  {
    id: 'log-2',
    reportCode: 'HN-2026-00124',
    action: 'CHECK-IN HIỆN TRƯỜNG',
    actor: 'Cán bộ Nguyễn Văn Bình',
    time: '2026-08-20 10:15',
    details: 'Đã check-in tại ngõ 477 Nguyễn Trãi. Máy hút nước đang vận hành.',
  },
  {
    id: 'log-3',
    reportCode: 'HN-2026-00110',
    action: 'HOÀN THÀNH NGHIỆM THU',
    actor: 'Quản trị viên Vũ Hoàng Giang',
    time: '2026-08-19 16:45',
    details: 'Xác nhận ảnh chụp sau thi công đạt tiêu chuẩn. Đã gửi thông báo tới người dân.',
  },
];
