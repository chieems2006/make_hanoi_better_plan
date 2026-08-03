import React, { useState } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { UserProfile } from '../../../types/auth.types';

/**
 * Interface cho Props của PublicLayout
 */
export interface FilterOption {
  id: string;
  label: string;
  category?: string;
}

export interface PublicLayoutProps {
  /** Thông tin người dùng hiện tại (Khách = null/undefined, Người dân = UserProfile) */
  user?: UserProfile | null;
  /** Số lượng thông báo chưa đọc (UC-18) */
  unreadNotificationsCount?: number;
  /** Callback xử lý khi click Đăng xuất (UC-02) */
  onLogout?: () => void;
  /** Danh sách bộ lọc chuyên mục */
  filterOptions?: FilterOption[];
  /** Mã bộ lọc đang được chọn */
  activeFilterId?: string;
  /** Callback khi đổi bộ lọc */
  onFilterChange?: (filterId: string) => void;
  /** Callback khi bấm nút CTA "+ Phản ánh tại đây" */
  onReportClick?: () => void;
}

const DEFAULT_FILTERS: FilterOption[] = [
  { id: 'all', label: 'Tất cả phản ánh' },
  { id: 'trash', label: 'Rác thải môi trường' },
  { id: 'traffic', label: 'Giao thông & Đô thị' },
  { id: 'flood', label: 'Ngập lụt úng ngập' },
  { id: 'infrastructure', label: 'Hạ tầng cây xanh' },
  { id: 'urgent', label: 'Khẩn cấp' },
];

/**
 * PublicLayout: Layout thiết kế theo phương án "Hanoi Garden Story Map"
 * dành cho Khách truy cập & Người dân (Citizen).
 * 
 * ĐẶC TẢ THIẾT KẾ:
 * 1. Map-first: Bản đồ tràn viền 100vw x 100vh không chia cột cố định.
 * 2. Floating Elements: Header và Thanh bộ lọc chip nằm nổi (z-index cao) trên nền bản đồ.
 * 3. Responsive: Hỗ trợ tìm kiếm, CTA tạo phản ánh & chip cuộn ngang min-touch 44px trên Mobile.
 * 4. Outlet Container: Chừa chỗ cho Map Container chính và Story Sheet (Bottom Sheet).
 */
export function PublicLayout({
  user,
  unreadNotificationsCount = 2,
  onLogout,
  filterOptions = DEFAULT_FILTERS,
  activeFilterId = 'all',
  onFilterChange,
  onReportClick,
}: PublicLayoutProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState(activeFilterId);
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  const handleFilterClick = (id: string) => {
    setSelectedFilter(id);
    if (onFilterChange) {
      onFilterChange(id);
    }
  };

  const handleNewReport = () => {
    if (onReportClick) {
      onReportClick();
    } else {
      navigate('/reports/new');
    }
  };

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-white font-sans text-slate-800">

      {/* =========================================================================
          1. FLOATING HEADER (THANH THÔNG TIN NỔI TRÊN BẢN ĐỒ)
          - Đặt z-index: 40 để nằm nổi trên Map Container & Filters
          - Áp dụng Glassmorphism (backdrop-blur-md + bg-white/90 + shadow-lg)
          ========================================================================= */}
      <header className="fixed top-3 left-3 right-3 lg:top-4 lg:left-4 lg:right-4 z-40 bg-white/95 backdrop-blur-md border border-slate-200/80 rounded-2xl shadow-lg px-3 py-2.5 lg:px-5 lg:py-3 transition-all">
        <div className="flex items-center justify-between gap-2 lg:gap-4">

          {/* LOGO & HỆ THỐNG */}
          <Link to="/" className="flex items-center gap-2.5 shrink-0 group">
            <div className="w-10 h-10 rounded-xl bg-[#407F3E] text-white flex items-center justify-center font-bold text-lg shadow-md shadow-[#407F3E]/20 group-hover:scale-105 transition-transform">
              HN
            </div>
            <div className="hidden sm:block">
              <span className="font-extrabold text-base lg:text-lg tracking-tight text-slate-900 block leading-none">
                Make HN Better
              </span>
              <span className="text-[11px] font-medium text-[#407F3E] tracking-wide block mt-0.5">
                Hanoi Garden Story Map
              </span>
            </div>
          </Link>

          {/* Ô TÌM KIẾM ĐÔ THỊ (CENTER SEARCH BAR) */}
          <div className="flex-1 max-w-md lg:max-w-xl mx-1 sm:mx-2">
            <div className="relative flex items-center">
              <svg className="w-5 h-5 absolute left-3 text-slate-400 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm địa điểm, sự cố rác thải, ngập lụt..."
                className="w-full min-h-[44px] pl-10 pr-4 py-2 text-sm bg-slate-100/90 hover:bg-slate-100 focus:bg-white border border-slate-200 focus:border-[#407F3E] rounded-xl outline-none transition-all placeholder:text-slate-400"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 text-slate-400 hover:text-slate-600 min-h-[44px] min-w-[44px] flex items-center justify-center"
                >
                  ✕
                </button>
              )}
            </div>
          </div>

          {/* HÀNH ĐỘNG NGƯỜI DÙNG & PROFILE / AUTH (RIGHT ACTIONS) */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">

            {/* CTA BẤM PHẢN ÁNH TẠI ĐÂY (NFR Design Token Action Color: #407F3E) */}
            <button
              onClick={handleNewReport}
              className="min-h-[44px] px-3 sm:px-4 py-2 bg-[#407F3E] hover:bg-[#346933] active:bg-[#2b552a] text-white font-semibold text-xs sm:text-sm rounded-xl shadow-md shadow-[#407F3E]/25 flex items-center gap-1.5 transition-all transform active:scale-95"
            >
              <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4" />
              </svg>
              <span className="hidden xs:inline">Phản ánh tại đây</span>
            </button>

            {/* KHU VỰC THÔNG BÁO UC-18 & USER PROFILE / LOGIN */}
            {user ? (
              <div className="flex items-center gap-2">
                {/* NOTIFICATION BELL ICON VỚI BADGE CHƯA ĐỌC (UC-18) */}
                <button
                  onClick={() => navigate('/my-reports')}
                  className="relative min-h-[44px] min-w-[44px] p-2.5 rounded-xl bg-slate-100 hover:bg-slate-200/80 text-slate-700 flex items-center justify-center transition-colors"
                  title="Thông báo phản ánh"
                  aria-label="Thông báo"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                  </svg>
                  {unreadNotificationsCount > 0 && (
                    <span className="absolute top-1.5 right-1.5 min-w-[18px] h-[18px] px-1 bg-[#E68A8C] text-white text-[10px] font-extrabold rounded-full flex items-center justify-center border-2 border-white animate-pulse">
                      {unreadNotificationsCount > 9 ? '9+' : unreadNotificationsCount}
                    </span>
                  )}
                </button>

                {/* USER AVATAR & DROPDOWN (UC-02) */}
                <div className="relative">
                  <button
                    onClick={() => setShowProfileMenu(!showProfileMenu)}
                    className="min-h-[44px] flex items-center gap-2 p-1 pl-1 pr-2.5 rounded-xl bg-slate-100 hover:bg-slate-200/80 border border-slate-200 transition-colors"
                  >
                    <div className="w-8 h-8 rounded-lg bg-[#407F3E] text-white font-bold text-sm flex items-center justify-center uppercase">
                      {user.fullName ? user.fullName.charAt(0) : 'U'}
                    </div>
                    <span className="hidden md:inline font-medium text-xs text-slate-800 max-w-[100px] truncate">
                      {user.fullName}
                    </span>
                    <svg className="w-4 h-4 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>

                  {/* DROPDOWN MENU */}
                  {showProfileMenu && (
                    <div className="absolute right-0 mt-2 w-52 bg-white rounded-2xl shadow-xl border border-slate-100 py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                      <div className="px-4 py-2 border-b border-slate-100">
                        <p className="text-xs font-bold text-slate-900 truncate">{user.fullName}</p>
                        <p className="text-[11px] text-slate-500 truncate">{user.email}</p>
                        <span className="inline-block mt-1 px-2 py-0.5 text-[10px] font-semibold bg-[#DBD468]/30 text-slate-800 rounded-md">
                          {user.role}
                        </span>
                      </div>
                      <Link
                        to="/my-reports"
                        onClick={() => setShowProfileMenu(false)}
                        className="w-full text-left px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 flex items-center gap-2 min-h-[44px]"
                      >
                        <svg className="w-4 h-4 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                        Phản ánh của tôi
                      </Link>
                      <button
                        onClick={() => {
                          setShowProfileMenu(false);
                          if (onLogout) onLogout();
                        }}
                        className="w-full text-left px-4 py-2 text-xs font-semibold text-[#E68A8C] hover:bg-red-50 flex items-center gap-2 min-h-[44px]"
                      >
                        <svg className="w-4 h-4 text-[#E68A8C]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                        </svg>
                        Đăng xuất (UC-02)
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-1.5 sm:gap-2">
                <Link
                  to="/login"
                  className="min-h-[44px] px-3 py-2 text-xs sm:text-sm font-medium text-slate-700 hover:text-[#407F3E] hover:bg-slate-100/80 rounded-xl transition-colors flex items-center"
                >
                  Đăng nhập
                </Link>
                <Link
                  to="/register"
                  className="min-h-[44px] px-3 py-2 text-xs sm:text-sm font-semibold text-[#407F3E] bg-[#407F3E]/10 hover:bg-[#407F3E]/20 rounded-xl transition-colors flex items-center"
                >
                  Đăng ký
                </Link>
              </div>
            )}
          </div>

        </div>
      </header>

      {/* =========================================================================
          2. FLOATING FILTER CHIPS (BỘ LỌC CHUYÊN MỤC NỔI DƯỚI HEADER)
          - Đặt z-index: 30
          - Vùng chạm tối thiểu (min-h-[44px]) cho thao tác trên Mobile
          - Hỗ trợ cuộn ngang (overflow-x-auto, scrollbar-none)
          ========================================================================= */}
      <nav className="fixed top-20 left-3 right-3 lg:top-20 lg:left-4 lg:right-4 z-30 flex items-center gap-2 overflow-x-auto py-1 scrollbar-none no-scrollbar">
        {filterOptions.map((chip) => {
          const isActive = selectedFilter === chip.id;
          return (
            <button
              key={chip.id}
              onClick={() => handleFilterClick(chip.id)}
              className={`min-h-[44px] px-4 py-2 text-xs lg:text-sm font-semibold rounded-full whitespace-nowrap shadow-sm border transition-all shrink-0 flex items-center justify-center ${isActive
                  ? 'bg-[#407F3E] text-white border-[#407F3E] shadow-md shadow-[#407F3E]/20 scale-105'
                  : 'bg-white/95 backdrop-blur-md text-slate-700 border-slate-200 hover:bg-slate-100 hover:border-slate-300'
                }`}
            >
              {chip.label}
            </button>
          );
        })}
      </nav>

      {/* =========================================================================
          3. MAIN MAP-FIRST OUTLET CONTAINER
          - Kỹ thuật: <Outlet /> render Bản đồ chính (Leaflet/Mapbox 100% viewport)
            và Story Sheet / Bottom Sheet đè lên trên bản đồ.
          - Vùng viewport phẳng, không chia cột cứng trên cả Mobile & Desktop.
          ========================================================================= */}
      <main className="w-full h-full absolute inset-0 z-0">
        {/* Technical Comment: <Outlet /> tại đây chịu trách nhiệm render HomePage chứa Map view 
            và Story Sheet (Bottom Sheet) nổi hiển thị chi tiết phản ánh đô thị */}
        <Outlet />
      </main>

    </div>
  );
}
