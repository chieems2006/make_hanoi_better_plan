import { useState } from 'react';
import { Link } from 'react-router-dom';
import { LogoMark } from '@/components/common/LogoMark';
import { Button } from '@/components/ui/Button';
import { MOCK_AUDIT_LOGS, MOCK_SLA_CONFIG, type SlaItem } from '@/constants/admin-data';
import { ROUTES } from '@/constants/routes';
import { useAuth } from '@/hooks/useAuth';

interface AdminHeaderProps {
  activeTab: 'reports' | 'dashboard';
  onToast?: (msg: string) => void;
}

export function AdminHeader({ activeTab, onToast }: AdminHeaderProps) {
  const { user, logout } = useAuth();
  const [showSlaModal, setShowSlaModal] = useState(false);
  const [showAuditModal, setShowAuditModal] = useState(false);
  const [slaConfig, setSlaConfig] = useState<SlaItem[]>(MOCK_SLA_CONFIG);
  const [localToast, setLocalToast] = useState<string | null>(null);

  const notifyToast = (msg: string) => {
    if (onToast) {
      onToast(msg);
    } else {
      setLocalToast(msg);
      setTimeout(() => setLocalToast(null), 3000);
    }
  };

  return (
    <>
      {localToast ? (
        <div className="admin-toast-banner" role="status">
          {localToast}
        </div>
      ) : null}

      <header className="portal-header portal-header--admin">
        <div className="admin-header-brand-group">
          <Link className="portal-brand" to={ROUTES.HOME}>
            <LogoMark variant="dark" />
            <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.15 }}>
              <strong style={{ color: '#ffffff', fontSize: '1.05rem', fontWeight: 800, letterSpacing: '0.02em' }}>HANOI GUARD</strong>
              <small style={{ color: '#a7f3d0', fontSize: '0.68rem', fontWeight: 700 }}>Make Ha Noi Better</small>
            </div>
          </Link>
          <div className="admin-header-title-divider">
            <span className="header-role-badge header-role-badge--admin">
              🏛️ TRẠM CHỈ HUY QUẢN TRỊ VIÊN ĐÔ THỊ
            </span>
            <p className="eyebrow" style={{ color: '#a7f3d0', margin: '0.1rem 0 0 0', fontSize: '0.75rem', fontWeight: 700 }}>
              HỆ THỐNG QUẢN TRỊ &amp; ĐIỀU PHỐI HẠ TẦNG HÀ NỘI
            </p>
            <h1 className="admin-header-heading" style={{ color: '#ffffff', fontSize: '1.25rem', fontWeight: 800, margin: '0.1rem 0 0 0' }}>
              Quản lý Phản ánh &amp; Điều phối Thi công
            </h1>
          </div>
        </div>

        <nav className="header-nav">
          <Link
            to={ROUTES.ADMIN_REPORTS}
            className={`btn-nav-action ${activeTab === 'reports' ? 'is-active' : ''}`}
          >
            📋 Xử Lý Phản Ánh
          </Link>
          <Link
            to={ROUTES.ADMIN_DASHBOARD}
            className={`btn-nav-action ${activeTab === 'dashboard' ? 'is-active' : ''}`}
          >
            📊 Dashboard Thống Kê
          </Link>
          <button
            type="button"
            className="btn-nav-action"
            onClick={() => setShowSlaModal(true)}
            title="Cấu hình hạn chót xử lý SLA theo loại sự cố"
          >
            ⚙️ Quy chuẩn SLA
          </button>
          <button
            type="button"
            className="btn-nav-action"
            onClick={() => setShowAuditModal(true)}
            title="Nhật ký Audit toàn hệ thống"
          >
            📜 Audit ({MOCK_AUDIT_LOGS.length})
          </button>
          <Link
            to={ROUTES.INTRO}
            className="btn-nav-action"
            title="Trang giới thiệu nền tảng Hanoi Guard"
          >
            🌿 Giới thiệu
          </Link>
          <Link
            to={ROUTES.HOME}
            className="button-link btn-pub-map-link"
            title="Xem bản đồ công khai người dân"
          >
            🌐 Xem Bản đồ Công khai
          </Link>

          {user ? (
            <div className="admin-user-badge">
              <span className="admin-user-name">👤 {user.fullName}</span>
              <button
                type="button"
                onClick={logout}
                className="admin-logout-btn"
                title="Đăng xuất tài khoản quản trị"
              >
                🚪 Đăng xuất
              </button>
            </div>
          ) : null}
        </nav>
      </header>

      {/* SLA CONFIG MODAL */}
      {showSlaModal ? (
        <div className="modal-backdrop" onClick={() => setShowSlaModal(false)}>
          <div className="modal-card modal-card--lg" onClick={(e) => e.stopPropagation()}>
            <header className="modal-header">
              <h3>⚙️ Cấu Hình Hạn Chót Xử Lý SLA Theo Loại Sự Cố</h3>
              <button type="button" className="close-btn" onClick={() => setShowSlaModal(false)}>
                ✕
              </button>
            </header>
            <div className="modal-body">
              <p className="muted-text" style={{ fontSize: '0.88rem', marginBottom: '1rem' }}>
                Cấu hình thời gian giải quyết tối đa (giờ) cho từng loại sự cố hạ tầng đô thị trên địa bàn các Phường.
              </p>
              <table className="admin-sla-table">
                <thead>
                  <tr>
                    <th>Danh mục sự cố</th>
                    <th>Phạm vi áp dụng</th>
                    <th>Hạn chót SLA (Giờ)</th>
                    <th>Trạng thái</th>
                  </tr>
                </thead>
                <tbody>
                  {slaConfig.map((item, idx) => (
                    <tr key={item.category}>
                      <td>
                        <strong>{item.category}</strong>
                      </td>
                      <td>{item.ward}</td>
                      <td>
                        <input
                          type="number"
                          className="sla-hours-input"
                          value={item.limitHours}
                          onChange={(e) => {
                            const val = Number(e.target.value);
                            const copy = [...slaConfig];
                            copy[idx].limitHours = val;
                            setSlaConfig(copy);
                          }}
                        />{' '}
                        giờ
                      </td>
                      <td>
                        <span className="text-success" style={{ fontWeight: 700 }}>
                          ✓ Đang kích hoạt
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div
                style={{
                  marginTop: '1.5rem',
                  display: 'flex',
                  justifyContent: 'flex-end',
                  gap: '0.75rem',
                }}
              >
                <Button variant="ghost" onClick={() => setShowSlaModal(false)}>
                  Hủy bỏ
                </Button>
                <Button
                  onClick={() => {
                    setShowSlaModal(false);
                    notifyToast('✓ Đã lưu quy chuẩn thời gian xử lý SLA thành công.');
                  }}
                >
                  Lưu Cấu Hình SLA
                </Button>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {/* AUDIT LOG MODAL */}
      {showAuditModal ? (
        <div className="modal-backdrop" onClick={() => setShowAuditModal(false)}>
          <div className="modal-card modal-card--lg" onClick={(e) => e.stopPropagation()}>
            <header className="modal-header">
              <h3>📜 Nhật Ký Audit Toàn Hệ Thống</h3>
              <button type="button" className="close-btn" onClick={() => setShowAuditModal(false)}>
                ✕
              </button>
            </header>
            <div className="modal-body">
              <p className="muted-text" style={{ fontSize: '0.88rem', marginBottom: '1rem' }}>
                Ghi vết tự động mọi hành động phê duyệt Triage, phân công cán bộ, và nghiệm thu công trình.
              </p>
              <div className="audit-log-list">
                {MOCK_AUDIT_LOGS.map((log) => (
                  <div key={log.id} className="audit-log-item">
                    <div className="audit-item-top">
                      <strong className="log-code">{log.reportCode}</strong>
                      <span className="log-action-badge">{log.action}</span>
                      <small className="log-time">{log.time}</small>
                    </div>
                    <p className="log-details">{log.details}</p>
                    <span className="log-actor">
                      Thực hiện bởi: <strong>{log.actor}</strong>
                    </span>
                  </div>
                ))}
              </div>
              <div style={{ marginTop: '1.25rem', textAlign: 'right' }}>
                <Button variant="ghost" onClick={() => setShowAuditModal(false)}>
                  Đóng
                </Button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
