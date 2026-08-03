import React, { useState } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { UserProfile } from '../../../types/auth.types';

/**
 * Props Interface cho AdminLayout
 */
export interface AdminMenuItem {
  id: string;
  label: string;
  path: string;
  icon: React.ReactNode;
  badge?: string | number;
}

export interface AdminLayoutProps {
  /** Thông tin Quản trị viên (Admin Profile) */
  user?: UserProfile | null;
  /** Số thông báo chưa đọc (UC-18) */
  unreadNotificationsCount?: number;
  /** Callback xử lý Đăng xuất (UC-02) */
  onLogout?: () => void;
  /** Tiêu đề ngữ cảnh hiện tại trên Topbar */
  currentContextTitle?: string;
}

/**
 * AdminLayout: Trung tâm Điều hành Đô thị dành cho Quản trị viên (Admin).
 * 
 * ĐẶC TẢ THIẾT KẾ:
 * 1. Desktop Command Center: Sidebar bên trái 240px-260px cố định, Topbar tiêu đề & thông báo.
 * 2. Mobile Responsive: Drawer Sidebar trượt ẩn/hiện bằng nút Hamburger.
 * 3. Danh sách Menu Bắt buộc (UC Admin):
 *    - Điều hành bản đồ (Bản đồ + Hàng đợi Triage)
 *    - Dashboard (KPI, Thống kê SLA)
 *    - Quản lý Phường/Boundary
 *    - Quản lý Danh mục & SLA
 *    - Quản lý Người dùng
 *    - Nhật ký hệ thống (Audit logs)
 * 4. Main Content: Chứa <Outlet /> tự động mở rộng chiếm toàn bộ diện tích còn lại.
 */
export function AdminLayout({
  user = {
    id: 'adm-01',
    fullName: 'Nguyễn Văn Admin',
    email: 'admin@hanoi.gov.vn',
    role: 'ADMIN',
  },
  unreadNotificationsCount = 5,
  onLogout,
  currentContextTitle,
}: AdminLayoutProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // DANH SÁCH 6 MENU BẮT BUỘC THEO ĐẶC TẢ SRS 3.0 & RBAC DÀNH CHO ADMIN
  const ADMIN_MENU_ITEMS: AdminMenuItem[] = [
    {
      id: 'triage',
      label: 'Điều hành bản đồ & Triage',
      path: '/admin/triage',
      badge: 'Mới 12',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
        </svg>
      ),
    },
    {
      id: 'dashboard',
      label: 'Dashboard KPI & SLA',
      path: '/admin/dashboard',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v12a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v12a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM9 12a2 2 0 012-2h2a2 2 0 012 2v6a2 2 0 01-2 2h-2a2 2 0 01-2-2v-6z" />
        </svg>
      ),
    },
    {
      id: 'boundaries',
      label: 'Quản lý Phường / Boundary',
      path: '/admin/boundaries',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      ),
    },
    {
      id: 'categories',
      label: 'Quản lý Danh mục & SLA',
      path: '/admin/categories',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
        </svg>
      ),
    },
    {
      id: 'users',
      label: 'Quản lý Người dùng',
      path: '/admin/users',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
        </svg>
      ),
    },
    {
      id: 'audit-logs',
      label: 'Nhật ký hệ thống (Audit)',
      path: '/admin/audit-logs',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
        </svg>
      ),
    },
  ];

  // Tự động tìm tiêu đề ngữ cảnh nếu không truyền vào
  const activeMenu = ADMIN_MENU_ITEMS.find((m) => location.pathname.startsWith(m.path));
  const pageTitle = currentContextTitle || activeMenu?.label || 'Trung tâm Điều hành Admin';

  return (
    <div className="min-h-screen flex bg-slate-100 font-sans text-slate-800">

      {/* =========================================================================
          1. BACKDROP OVERLAY DÀNH CHO MOBILE WHEN SIDEBAR IS OPEN
          ========================================================================= */}
      {isSidebarOpen && (
        <div
          onClick={() => setIsSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-sm lg:hidden transition-opacity"
          aria-hidden="true"
        />
      )}

      {/* =========================================================================
          2. SIDEBAR MENU TRÁI (COMMAND CENTER NAVIGATION)
          - Cố định trên Desktop (lg:w-64)
          - Slide-over trên Mobile (z-50)
          ========================================================================= */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-64 bg-slate-900 text-white flex flex-col justify-between transition-transform duration-300 ease-in-out lg:translate-x-0 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
      >
        {/* SIDEBAR HEADER */}
        <div>
          <div className="h-16 px-6 flex items-center justify-between border-b border-slate-800">
            <Link to="/admin/dashboard" className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#407F3E] text-white flex items-center justify-center font-bold text-base shadow-md shadow-[#407F3E]/30">
                HN
              </div>
              <div>
                <span className="font-extrabold text-sm tracking-tight text-white block leading-none">
                  Make HN Better
                </span>
                <span className="text-[10px] font-bold text-[#DBD468] tracking-wider uppercase block mt-1">
                  Command Center
                </span>
              </div>
            </Link>
            <button
              onClick={() => setIsSidebarOpen(false)}
              className="lg:hidden text-slate-400 hover:text-white p-1 min-h-[44px] min-w-[44px] flex items-center justify-center"
            >
              ✕
            </button>
          </div>

          {/* SIDEBAR MENU LINKS */}
          <nav className="p-4 space-y-1.5 overflow-y-auto">
            <p className="px-3 text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">
              Quản trị hệ thống
            </p>
            {ADMIN_MENU_ITEMS.map((item) => {
              const isActive = location.pathname.startsWith(item.path);
              return (
                <Link
                  key={item.id}
                  to={item.path}
                  onClick={() => setIsSidebarOpen(false)}
                  className={`flex items-center justify-between px-3.5 py-3 rounded-xl text-xs font-semibold min-h-[44px] transition-all ${isActive
                      ? 'bg-[#407F3E] text-white shadow-lg shadow-[#407F3E]/30 font-bold translate-x-1'
                      : 'text-slate-300 hover:bg-slate-800/90 hover:text-white'
                    }`}
                >
                  <div className="flex items-center gap-3">
                    <span className={isActive ? 'text-white' : 'text-slate-400'}>
                      {item.icon}
                    </span>
                    <span>{item.label}</span>
                  </div>
                  {item.badge && (
                    <span className="px-2 py-0.5 text-[10px] font-extrabold bg-[#DBD468] text-slate-900 rounded-full">
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* SIDEBAR FOOTER (USER PROFILE & LOGOUT UC-02) */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/50">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-[#407F3E] text-white font-bold flex items-center justify-center border border-slate-700">
              {user?.fullName ? user.fullName.charAt(0) : 'A'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold text-white truncate">{user?.fullName}</p>
              <p className="text-[11px] text-slate-400 truncate">{user?.email}</p>
              <span className="inline-block mt-0.5 px-2 py-0.2 text-[9px] font-extrabold bg-[#DBD468]/20 text-[#DBD468] rounded">
                {user?.role || 'ADMIN'}
              </span>
            </div>
          </div>
          <button
            onClick={() => {
              if (onLogout) onLogout();
              else navigate('/login');
            }}
            className="w-full min-h-[44px] px-3 py-2 bg-slate-800 hover:bg-[#E68A8C]/20 hover:text-[#E68A8C] text-slate-300 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-colors border border-slate-700/60"
          >
            <svg className="w-4 h-4 text-current" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            Đăng xuất hệ thống (UC-02)
          </button>
        </div>
      </aside>

      {/* =========================================================================
          3. MAIN CONTENT CONTAINER (TOPBAR + OUTLET VÙNG NỘI DUNG VỚI THÔNG BÁO UC-18)
          ========================================================================= */}
      <div className="flex-1 flex flex-col min-w-0 lg:pl-64">

        {/* TOPBAR */}
        <header className="h-16 bg-white border-b border-slate-200 px-4 lg:px-8 flex items-center justify-between sticky top-0 z-30 shadow-sm">

          <div className="flex items-center gap-3">
            {/* HAMBURGER BUTTON FOR MOBILE */}
            <button
              onClick={() => setIsSidebarOpen(true)}
              className="lg:hidden p-2 text-slate-600 hover:bg-slate-100 rounded-xl min-h-[44px] min-w-[44px] flex items-center justify-center"
              aria-label="Mở Menu Admin"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>

            {/* BREADCRUMB & PAGE CONTEXT TITLE */}
            <div>
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-400">
                <span>Admin</span>
                <span>/</span>
                <span className="text-[#407F3E] font-semibold">{pageTitle}</span>
              </div>
              <h1 className="text-base lg:text-lg font-bold text-slate-900 leading-none mt-0.5">
                {pageTitle}
              </h1>
            </div>
          </div>

          {/* TOPBAR RIGHT: NOTIFICATION (UC-18) & PROFILE */}
          <div className="flex items-center gap-3">

            {/* NOTIFICATION BELL WITH BADGE (UC-18) */}
            <button
              onClick={() => navigate('/admin/triage')}
              className="relative min-h-[44px] min-w-[44px] p-2.5 rounded-xl bg-slate-100 hover:bg-slate-200/80 text-slate-700 flex items-center justify-center transition-colors"
              title="Thông báo điều hành"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
              </svg>
              {unreadNotificationsCount > 0 && (
                <span className="absolute top-1.5 right-1.5 min-w-[18px] h-[18px] px-1 bg-[#E68A8C] text-white text-[10px] font-extrabold rounded-full flex items-center justify-center border-2 border-white animate-bounce">
                  {unreadNotificationsCount}
                </span>
              )}
            </button>

            {/* AVATAR BADGE */}
            <div className="hidden sm:flex items-center gap-2 pl-3 border-l border-slate-200">
              <div className="w-8 h-8 rounded-lg bg-[#407F3E] text-white font-bold text-xs flex items-center justify-center">
                {user?.fullName ? user.fullName.charAt(0) : 'A'}
              </div>
              <div className="text-left">
                <p className="text-xs font-bold text-slate-800 leading-tight">{user?.fullName}</p>
                <p className="text-[10px] font-semibold text-[#407F3E]">Quản trị viên</p>
              </div>
            </div>

          </div>

        </header>

        {/* MAIN CONTENT OUTLET SLOT */}
        <main className="flex-1 overflow-y-auto p-4 lg:p-6 bg-slate-50">
          {/* Technical Comment: <Outlet /> tại đây sẽ render các màn hình Dashboard, 
              Điều hành triage bản đồ, Quản lý Phường, Danh mục SLA, User, Audit log */}
          <Outlet />
        </main>

      </div>

    </div>
  );
}
