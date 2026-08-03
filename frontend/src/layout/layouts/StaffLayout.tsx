import React, { useState } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { UserProfile } from '../../../types/auth.types';

/**
 * Props Interface cho StaffLayout
 */
export interface StaffNavItem {
  id: string;
  label: string;
  path: string;
  icon: React.ReactNode;
  badge?: string | number;
}

export interface StaffLayoutProps {
  /** Thông tin Nhân viên xử lý (Staff Profile) */
  user?: UserProfile | null;
  /** Số thông báo nhiệm vụ chưa đọc (UC-18) */
  unreadNotificationsCount?: number;
  /** Callback xử lý Đăng xuất (UC-02) */
  onLogout?: () => void;
  /** Tên khu vực / Đội xử lý phụ trách */
  assignedUnitName?: string;
}

/**
 * StaffLayout: Giao diện Mobile-first dành cho Nhân viên xử lý sự cố ngoài hiện trường.
 * 
 * ĐẶC TẢ THIẾT KẾ:
 * 1. Mobile-First: Thiết kế ưu tiên hiển thị trên điện thoại thông minh (field operations).
 * 2. Bottom Navigation: Thanh điều hướng phía đáy màn hình với vùng chạm min-44px.
 *    - Danh sách nhiệm vụ (Task list)
 *    - Bản đồ nhiệm vụ (Task map)
 *    - Lịch sử xử lý
 * 3. Compact Header: Tích hợp Logo, đơn vị xử lý, Thông báo (UC-18) và Profile Đăng xuất (UC-02).
 * 4. Responsive Desktop: Tự động chuyển đổi sang giao diện Sidebar trên màn hình máy tính.
 * 5. Outlet Container: Chứa <Outlet /> nằm trọn giữa Header và Bottom Navigation.
 */
export function StaffLayout({
  user = {
    id: 'st-102',
    fullName: 'Trần Văn Cường',
    email: 'cuong.tv@hanoi.gov.vn',
    role: 'STAFF',
  },
  unreadNotificationsCount = 3,
  onLogout,
  assignedUnitName = 'Đội Quản lý Đô thị Phường Tràng Tiền',
}: StaffLayoutProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  // DANH SÁCH MENU ĐIỀU HƯỚNG DÀNH CHO NHÂN VIÊN (STAFF RBAC)
  const STAFF_NAV_ITEMS: StaffNavItem[] = [
    {
      id: 'tasks',
      label: 'Danh sách nhiệm vụ',
      path: '/staff/tasks',
      badge: unreadNotificationsCount,
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
        </svg>
      ),
    },
    {
      id: 'map',
      label: 'Bản đồ nhiệm vụ',
      path: '/staff/map',
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      ),
    },
    {
      id: 'history',
      label: 'Lịch sử xử lý',
      path: '/staff/history',
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
    },
  ];

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-100 font-sans text-slate-800">

      {/* =========================================================================
          1. COMPACT MOBILE/TABLET HEADER (HEADER GỌN NHẸ DI ĐỘNG)
          - Tích hợp Logo, Thông báo (UC-18), Profile & Logout (UC-02)
          ========================================================================= */}
      <header className="fixed top-0 left-0 right-0 z-40 h-14 bg-slate-900 text-white px-3 sm:px-4 flex items-center justify-between shadow-md border-b border-slate-800">

        {/* LOGO & ĐƠN VỊ PHỤ TRÁCH */}
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#407F3E] text-white flex items-center justify-center font-extrabold text-sm shadow-sm">
            HN
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-xs sm:text-sm leading-none text-white">
                Cán bộ hiện trường
              </span>
              <span className="px-1.5 py-0.2 text-[9px] font-extrabold bg-[#DBD468] text-slate-900 rounded">
                STAFF
              </span>
            </div>
            <p className="text-[10px] text-slate-400 truncate max-w-[180px] sm:max-w-[280px]">
              {assignedUnitName}
            </p>
          </div>
        </div>

        {/* TOP RIGHT: NOTIFICATION (UC-18) & PROFILE (UC-02) */}
        <div className="flex items-center gap-2">

          {/* NOTIFICATION BELL WITH BADGE (UC-18) */}
          <button
            onClick={() => navigate('/staff/tasks')}
            className="relative min-h-[44px] min-w-[44px] p-2 text-slate-300 hover:text-white flex items-center justify-center"
            title="Nhiệm vụ mới"
            aria-label="Thông báo nhiệm vụ"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
            </svg>
            {unreadNotificationsCount > 0 && (
              <span className="absolute top-2 right-2 min-w-[16px] h-[16px] px-1 bg-[#E68A8C] text-white text-[9px] font-extrabold rounded-full flex items-center justify-center border border-slate-900">
                {unreadNotificationsCount}
              </span>
            )}
          </button>

          {/* PROFILE AVATAR & DROPDOWN (UC-02) */}
          <div className="relative">
            <button
              onClick={() => setShowProfileMenu(!showProfileMenu)}
              className="min-h-[44px] min-w-[44px] flex items-center justify-center"
              aria-label="Menu tài khoản"
            >
              <div className="w-8 h-8 rounded-full bg-[#407F3E] text-white font-bold text-xs flex items-center justify-center border-2 border-slate-700">
                {user?.fullName ? user.fullName.charAt(0) : 'S'}
              </div>
            </button>

            {/* DROPDOWN PROFILE MENU */}
            {showProfileMenu && (
              <div className="absolute right-0 mt-1 w-56 bg-white text-slate-800 rounded-2xl shadow-xl border border-slate-200 py-2 z-50">
                <div className="px-4 py-2 border-b border-slate-100">
                  <p className="text-xs font-bold text-slate-900 truncate">{user?.fullName}</p>
                  <p className="text-[11px] text-slate-500 truncate">{user?.email}</p>
                  <p className="text-[10px] text-[#407F3E] font-semibold mt-0.5 truncate">{assignedUnitName}</p>
                </div>
                <button
                  onClick={() => {
                    setShowProfileMenu(false);
                    if (onLogout) onLogout();
                    else navigate('/login');
                  }}
                  className="w-full text-left px-4 py-2.5 text-xs font-semibold text-[#E68A8C] hover:bg-red-50 flex items-center gap-2 min-h-[44px]"
                >
                  <svg className="w-4 h-4 text-[#E68A8C]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                  </svg>
                  Đăng xuất tài khoản (UC-02)
                </button>
              </div>
            )}
          </div>

        </div>

      </header>

      {/* =========================================================================
          2. DESKTOP ADAPTIVE SIDEBAR (DÀNH CHO KHI NHÂN VIÊN MỞ TRÊN MÁY TÍNH)
          ========================================================================= */}
      <aside className="hidden md:flex flex-col w-60 bg-slate-900 text-white min-h-screen pt-16 px-4 border-r border-slate-800 shrink-0">
        <div className="mb-6">
          <p className="text-xs font-bold text-[#DBD468] uppercase tracking-wider">
            Nhiệm vụ xử lý
          </p>
          <p className="text-[11px] text-slate-400 mt-1">
            {assignedUnitName}
          </p>
        </div>

        <nav className="space-y-2 flex-1">
          {STAFF_NAV_ITEMS.map((item) => {
            const isActive = location.pathname.startsWith(item.path);
            return (
              <Link
                key={item.id}
                to={item.path}
                className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold min-h-[44px] transition-colors ${isActive
                    ? 'bg-[#407F3E] text-white shadow-md'
                    : 'text-slate-300 hover:bg-slate-800'
                  }`}
              >
                <div className="flex items-center gap-3">
                  {item.icon}
                  <span>{item.label}</span>
                </div>
                {item.badge ? (
                  <span className="px-2 py-0.5 text-[10px] bg-[#E68A8C] text-white rounded-full">
                    {item.badge}
                  </span>
                ) : null}
              </Link>
            );
          })}
        </nav>

        <div className="py-4 border-t border-slate-800">
          <button
            onClick={() => {
              if (onLogout) onLogout();
              else navigate('/login');
            }}
            className="w-full min-h-[44px] px-3 py-2 bg-slate-800 hover:bg-red-900/40 text-slate-300 hover:text-red-300 rounded-xl text-xs font-bold flex items-center justify-center gap-2"
          >
            Đăng xuất
          </button>
        </div>
      </aside>

      {/* =========================================================================
          3. MAIN CONTENT CONTAINER (OUTLET NHIỆM VỤ NẰM GIỮA HEADER VÀ BOTTOM NAV)
          ========================================================================= */}
      <main className="flex-1 overflow-y-auto pt-16 pb-20 md:pb-6 px-3 lg:px-6 bg-slate-50 min-h-screen">
        {/* Technical Comment: <Outlet /> tại đây chịu trách nhiệm render Màn hình 
            Danh sách nhiệm vụ (Task list), Bản đồ nhiệm vụ (Task map), và Lịch sử xử lý */}
        <Outlet />
      </main>

      {/* =========================================================================
          4. MOBILE BOTTOM NAVIGATION (THANH ĐIỀU HƯỚNG ĐÁY CHUẨN MOBILE FIELD WORKER)
          - Đặt z-index: 50
          - Vùng chạm tối thiểu 44px (min-h-[44px])
          - Nằm cố định ở đáy màn hình trên Mobile, ẩn đi trên Desktop (md:hidden)
          ========================================================================= */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 h-16 bg-white border-t border-slate-200/90 shadow-lg flex items-center justify-around px-2">
        {STAFF_NAV_ITEMS.map((item) => {
          const isActive = location.pathname.startsWith(item.path);
          return (
            <Link
              key={item.id}
              to={item.path}
              className={`flex flex-col items-center justify-center flex-1 h-full min-h-[44px] transition-colors relative ${isActive ? 'text-[#407F3E]' : 'text-slate-500 hover:text-slate-800'
                }`}
            >
              <div className="relative">
                {item.icon}
                {item.badge ? (
                  <span className="absolute -top-1 -right-2 min-w-[16px] h-[16px] px-1 bg-[#E68A8C] text-white text-[9px] font-extrabold rounded-full flex items-center justify-center">
                    {item.badge}
                  </span>
                ) : null}
              </div>
              <span className={`text-[10px] mt-1 tracking-tight ${isActive ? 'font-extrabold' : 'font-medium'}`}>
                {item.label}
              </span>
            </Link>
          );
        })}
      </nav>

    </div>
  );
}
