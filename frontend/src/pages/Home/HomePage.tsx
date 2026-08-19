import { useCallback, useEffect, useMemo, useRef, useState, type MouseEvent } from 'react';
import type { Map as LeafletMap } from 'leaflet';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { REPORT_STATUS_META } from '@/constants/report-status';
import { ROUTES, ROUTE_QUERY_KEYS } from '@/constants/routes';
import { formatDateTime } from '@/utils/date';
import { isReportCodeMatch, matchesVietnameseQuery } from '@/utils/vietnamese-search';
import { HANOI_PLACES } from '@/constants/hanoi-places';
import { NotificationCenter } from '@/components/common/NotificationCenter';
import { EmptyState } from '@/components/common/EmptyState';
import { MapFilters } from '@/components/map/MapFilters';
import { MapSearch, type SearchedLocationTarget } from '@/components/map/MapSearch';
import {
  HANOI_CENTER,
  ReportMap,
  type UserLocation,
  type ViewportSnapshot,
} from '@/components/map/ReportMap';
import { StorySheet } from '@/components/map/StorySheet/StorySheet';
import { useToast } from '@/components/ui/Toast';
import { useAuth } from '@/hooks/useAuth';
import { initialMapReports, mapCategories } from '@/services/mock/map.mock';
import { syncedReportService } from '@/services/synced-reports';
import type { StoryReport } from '@/types/report.types';

function LogoMark() {
  return (
    <span className="logo-mark" aria-hidden="true">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M12 2C6.48 2 2 6.48 2 12c0 3.66 1.98 6.86 4.93 8.58C6.38 18.57 6 16.35 6 14c0-4.42 3.58-8 8-8 2.35 0 4.57.38 6.58.93C18.86 3.98 15.66 2 12 2z" fill="#1e3a2b"/>
        <path d="M14 8c-3.31 0-6 2.69-6 6 0 1.77.38 3.44 1.05 4.95C10.56 19.62 12.23 20 14 20c4.42 0 8-3.58 8-8 0-1.77-.38-3.44-1.05-4.95C19.44 8.38 17.77 8 14 8z" fill="#4f7d6a"/>
      </svg>
    </span>
  );
}

function parseNumber(value: string | null, fallback: number): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function reportMatchesQuery(report: StoryReport, rawQuery: string): boolean {
  const query = rawQuery.trim();
  if (!query) return true;
  return (
    isReportCodeMatch(report.code, query) ||
    matchesVietnameseQuery(report.title, query) ||
    matchesVietnameseQuery(report.address, query) ||
    matchesVietnameseQuery(report.ward, query) ||
    matchesVietnameseQuery(report.category.name, query)
  );
}

export function HomePage() {
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const [reports, setReports] = useState<StoryReport[]>(() => syncedReportService.toStoryReports(user?.role, user?.email));
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchText, setSearchText] = useState(searchParams.get(ROUTE_QUERY_KEYS.SEARCH) ?? '');
  const [searchedLocation, setSearchedLocation] = useState<SearchedLocationTarget | null>(null);
  const [mapMode, setMapMode] = useState<'map' | 'list'>('map');
  const [map, setMap] = useState<LeafletMap | null>(null);
  const [viewport, setViewport] = useState<ViewportSnapshot | null>(null);
  const [userLocation, setUserLocation] = useState<UserLocation | null>(null);
  const [isLocating, setIsLocating] = useState(false);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [isInterestPending, setIsInterestPending] = useState(false);
  const [tileErrorCount, setTileErrorCount] = useState(0);
  const lastTriggerRef = useRef<HTMLElement | null>(null);
  const tileErrorCounterRef = useRef(0);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    setReports(syncedReportService.toStoryReports(user?.role, user?.email));
    const unsubscribe = syncedReportService.subscribe(() => {
      setReports(syncedReportService.toStoryReports(user?.role, user?.email));
    });
    return unsubscribe;
  }, [user?.role, user?.email]);

  const selectedCategory = searchParams.get(ROUTE_QUERY_KEYS.CATEGORY) ?? 'all';
  const selectedReportId = searchParams.get(ROUTE_QUERY_KEYS.REPORT_ID);
  const initialCenter = useMemo<[number, number]>(
    () => [
      parseNumber(searchParams.get(ROUTE_QUERY_KEYS.LATITUDE), HANOI_CENTER[0]),
      parseNumber(searchParams.get(ROUTE_QUERY_KEYS.LONGITUDE), HANOI_CENTER[1]),
    ],
    [],
  );
  const initialZoom = useMemo(
    () => Math.min(19, Math.max(10, Math.round(parseNumber(searchParams.get(ROUTE_QUERY_KEYS.ZOOM), 13)))),
    [],
  );

  useEffect(() => {
    const timer = window.setTimeout(() => setIsInitialLoading(false), 550);
    return () => window.clearTimeout(timer);
  }, []);

  const filteredReports = useMemo(
    () => reports.filter((report) => {
      const categoryMatches =
        selectedCategory === 'all' ||
        (selectedCategory === 'following'
          ? report.isInterested
          : (report.category.id === selectedCategory ||
             (report.category.code && report.category.code.toLowerCase() === selectedCategory.toLowerCase()) ||
             report.category.name.toLowerCase() === selectedCategory.toLowerCase()));
      return categoryMatches && reportMatchesQuery(report, searchParams.get(ROUTE_QUERY_KEYS.SEARCH) ?? '');
    }),
    [reports, searchParams, selectedCategory],
  );

  const selectedIndex = filteredReports.findIndex((report) => report.id === selectedReportId);
  const selectedReport = selectedIndex >= 0 ? filteredReports[selectedIndex] : null;

  const navigateWithParams = useCallback(
    (params: URLSearchParams, options?: { replace?: boolean; state?: unknown }): void => {
      navigate({ pathname: '/', search: params.toString() }, { replace: options?.replace, state: options?.state });
    },
    [navigate],
  );

  const openReport = useCallback(
    (reportId: string, trigger: HTMLElement | null): void => {
      lastTriggerRef.current = trigger;
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev);
        next.set(ROUTE_QUERY_KEYS.REPORT_ID, reportId);
        return next;
      }, { replace: false });
    },
    [setSearchParams],
  );

  const closeSheet = useCallback((): void => {
    const closingId = selectedReportId;
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.delete(ROUTE_QUERY_KEYS.REPORT_ID);
      return next;
    }, { replace: true });

    window.setTimeout(() => {
      if (lastTriggerRef.current) {
        lastTriggerRef.current.focus();
        return;
      }
      if (!closingId) return;
      const bubbleCore = document.querySelector<HTMLElement>(`[data-report-id="${closingId}"]`);
      bubbleCore?.closest<HTMLElement>('.leaflet-marker-icon')?.focus();
    }, 120);
  }, [selectedReportId, setSearchParams]);

  const navigateReport = (direction: -1 | 1): void => {
    const nextReport = filteredReports[selectedIndex + direction];
    if (!nextReport) return;
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.set(ROUTE_QUERY_KEYS.REPORT_ID, nextReport.id);
      return next;
    }, { replace: true });
  };

  const toggleInterest = (): void => {
    if (!selectedReport || isInterestPending) return;

    setIsInterestPending(true);
    const citizenName = user?.fullName || 'Người dân Hà Nội';
    const result = syncedReportService.toggleInterest(selectedReport.id, citizenName, user?.email, user?.role);

    if (result) {
      if (result.isInterested) {
        showToast(`❤️ Bạn đã bày tỏ Đồng quan điểm & Theo dõi tiến độ cho "${selectedReport.title.slice(0, 30)}..."`, 'success');
      } else {
        showToast(`🔕 Đã bỏ theo dõi phản ánh "${selectedReport.title.slice(0, 30)}..."`, 'info');
      }
    }

    window.setTimeout(() => {
      setIsInterestPending(false);
    }, 200);
  };

  const handleViewportChange = useCallback(
    (nextViewport: ViewportSnapshot): void => {
      setViewport((prev) => {
        if (
          prev &&
          prev.centerLat === nextViewport.centerLat &&
          prev.centerLng === nextViewport.centerLng &&
          prev.zoom === nextViewport.zoom
        ) {
          return prev;
        }
        return nextViewport;
      });

      const currentParams = new URLSearchParams(window.location.search);
      const currentLat = currentParams.get(ROUTE_QUERY_KEYS.LATITUDE);
      const currentLng = currentParams.get(ROUTE_QUERY_KEYS.LONGITUDE);
      const currentZoom = currentParams.get(ROUTE_QUERY_KEYS.ZOOM);

      const nextLatStr = nextViewport.centerLat.toFixed(5);
      const nextLngStr = nextViewport.centerLng.toFixed(5);
      const nextZoomStr = String(nextViewport.zoom);

      if (currentLat !== nextLatStr || currentLng !== nextLngStr || currentZoom !== nextZoomStr) {
        const next = new URLSearchParams(window.location.search);
        next.set(ROUTE_QUERY_KEYS.LATITUDE, nextLatStr);
        next.set(ROUTE_QUERY_KEYS.LONGITUDE, nextLngStr);
        next.set(ROUTE_QUERY_KEYS.ZOOM, nextZoomStr);
        navigateWithParams(next, { replace: true, state: location.state });
      }
    },
    [location.state, navigateWithParams],
  );

  const selectCategory = (categoryId: string): void => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (categoryId === 'all') next.delete(ROUTE_QUERY_KEYS.CATEGORY);
      else next.set(ROUTE_QUERY_KEYS.CATEGORY, categoryId);
      next.delete(ROUTE_QUERY_KEYS.REPORT_ID);
      return next;
    }, { replace: true });
  };

  const handleSelectReport = useCallback(
    (reportId: string): void => {
      const targetReport = reports.find((r) => r.id === reportId);
      if (!targetReport) return;
      setSearchText(targetReport.code);
      setSearchedLocation(null);
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev);
        next.set(ROUTE_QUERY_KEYS.REPORT_ID, reportId);
        next.set(ROUTE_QUERY_KEYS.SEARCH, targetReport.code);
        return next;
      }, { replace: true });
      map?.flyTo([targetReport.publicLocation.lat, targetReport.publicLocation.lng], 17, { duration: 0.6 });
      openReport(reportId, null);
    },
    [map, openReport, reports, setSearchParams],
  );

  const handleSelectLocation = useCallback(
    (locationTarget: SearchedLocationTarget): void => {
      setSearchedLocation(locationTarget);
      setSearchText(locationTarget.name);
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev);
        next.set(ROUTE_QUERY_KEYS.SEARCH, locationTarget.name);
        next.set(ROUTE_QUERY_KEYS.LATITUDE, locationTarget.lat.toFixed(5));
        next.set(ROUTE_QUERY_KEYS.LONGITUDE, locationTarget.lng.toFixed(5));
        next.set(ROUTE_QUERY_KEYS.ZOOM, String(locationTarget.zoom || 16));
        next.delete(ROUTE_QUERY_KEYS.REPORT_ID);
        return next;
      }, { replace: true });
      map?.flyTo([locationTarget.lat, locationTarget.lng], locationTarget.zoom || 16, { duration: 0.65 });
      showToast(`📍 Đã chuyển tới: ${locationTarget.name}`, 'info');
    },
    [map, setSearchParams, showToast],
  );

  const handleSearch = (): void => {
    const query = searchText.trim();
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (query) next.set(ROUTE_QUERY_KEYS.SEARCH, query);
      else next.delete(ROUTE_QUERY_KEYS.SEARCH);
      return next;
    }, { replace: true });

    if (!query) return;

    // 1. Try to find matched report
    const matchReport = reports.find((report) => {
      const categoryMatches = selectedCategory === 'all' || report.category.id === selectedCategory;
      return categoryMatches && reportMatchesQuery(report, query);
    });

    if (matchReport) {
      map?.flyTo([matchReport.publicLocation.lat, matchReport.publicLocation.lng], 17, { duration: 0.55 });
      openReport(matchReport.id, null);
      return;
    }

    // 2. Try to find matched Hanoi Street or Landmark
    const matchedPlace = HANOI_PLACES.find((place) => {
      const nameMatch = matchesVietnameseQuery(place.name, query);
      const districtMatch = matchesVietnameseQuery(place.district, query);
      const keywordMatch = place.keywords.some((kw) => matchesVietnameseQuery(kw, query));
      return nameMatch || districtMatch || keywordMatch;
    });

    if (matchedPlace) {
      handleSelectLocation({
        name: matchedPlace.name,
        address: `${matchedPlace.name}, ${matchedPlace.district}, Hà Nội`,
        lat: matchedPlace.coordinates.lat,
        lng: matchedPlace.coordinates.lng,
        zoom: matchedPlace.type === 'district' ? 14 : 16,
        type: matchedPlace.type,
      });
      return;
    }

    showToast(`Không tìm thấy kết quả khớp cho "${query}". Thử tìm theo mã (HN-2026...) hoặc tên phố.`, 'warning');
  };

  const resetToHanoiCenter = useCallback(() => {
    map?.flyTo(HANOI_CENTER, 13, { duration: 0.55 });
    setSearchedLocation(null);
    setSearchText('');
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.delete(ROUTE_QUERY_KEYS.LATITUDE);
      next.delete(ROUTE_QUERY_KEYS.LONGITUDE);
      next.delete(ROUTE_QUERY_KEYS.ZOOM);
      next.delete(ROUTE_QUERY_KEYS.REPORT_ID);
      next.delete(ROUTE_QUERY_KEYS.SEARCH);
      return next;
    }, { replace: true });
    showToast('Đã di chuyển về trung tâm Thủ đô Hà Nội.', 'info');
  }, [map, setSearchParams, showToast]);

  const clearFilters = (): void => {
    setSearchText('');
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      [ROUTE_QUERY_KEYS.CATEGORY, ROUTE_QUERY_KEYS.SEARCH, ROUTE_QUERY_KEYS.REPORT_ID].forEach((key) => next.delete(key));
      return next;
    }, { replace: true });
  };

  const locateUser = (): void => {
    if (isLocating) return;
    if (!navigator.geolocation) {
      showToast('Trình duyệt không hỗ trợ GPS. Bạn vẫn có thể kéo và tìm trên bản đồ.', 'warning');
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const nextLocation: UserLocation = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy,
        };
        setUserLocation(nextLocation);
        map?.flyTo([nextLocation.latitude, nextLocation.longitude], 16, { duration: 0.65 });
        showToast(`Đã xác định vị trí, sai số khoảng ${Math.round(nextLocation.accuracy)} m.`, 'success');
        setIsLocating(false);
      },
      (error) => {
        const message = error.code === error.PERMISSION_DENIED
          ? 'Bạn đã từ chối GPS. Bản đồ và tìm kiếm vẫn hoạt động bình thường.'
          : 'Không thể lấy GPS. Hãy thử lại hoặc chọn vị trí thủ công.';
        showToast(message, 'warning');
        setIsLocating(false);
      },
      { enableHighAccuracy: true, timeout: 12_000, maximumAge: 20_000 },
    );
  };

  const handleTileError = (): void => {
    tileErrorCounterRef.current += 1;
    setTileErrorCount(tileErrorCounterRef.current);
    if (tileErrorCounterRef.current === 4) {
      showToast('Một số ô bản đồ không tải được. Có thể chuyển sang danh sách dự phòng.', 'warning');
    }
  };

  return (
    <main className="map-page">
      <section className="map-canvas" aria-label="Bản đồ phản ánh công khai tại Hà Nội">
        {mapMode === 'map' ? (
          <ReportMap
            reports={filteredReports}
            selectedReport={selectedReport}
            userLocation={userLocation}
            searchedLocation={searchedLocation}
            onOpenReport={openReport}
            onMapReady={setMap}
            onViewportChange={handleViewportChange}
            onTileError={handleTileError}
            initialCenter={initialCenter}
            initialZoom={initialZoom}
          />
        ) : (
          <div className="fallback-list-panel fallback-list-panel--full">
            <div className="fallback-heading" style={{ marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <span className="eyebrow" style={{ color: '#059669', fontWeight: 800 }}>
                  📋 Danh sách tổng hợp phản ánh
                </span>
                <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: '#0f172a', margin: '0.2rem 0' }}>
                  Tất cả vấn đề hạ tầng tại Hà Nội ({filteredReports.length})
                </h2>
                <p style={{ fontSize: '0.88rem', color: '#64748b', margin: 0 }}>
                  Đồng bộ dữ liệu thời gian thực với bản đồ GPS và hệ thống tiếp nhận đô thị.
                </p>
              </div>
              <Button variant="primary" onClick={() => setMapMode('map')}>
                🗺️ Chuyển sang Bản đồ
              </Button>
            </div>

            {filteredReports.length ? (
              <div className="spacious-report-grid">
                {filteredReports.map((report) => (
                  <article key={report.id} className="spacious-report-card">
                    <div className="spacious-card-body">
                      {/* Thumbnail */}
                      <div className="spacious-card-media">
                        <img src={report.coverImage?.url} alt={report.title} />
                        <span className="spacious-code-badge">{report.code}</span>
                      </div>

                      {/* Content */}
                      <div className="spacious-card-content">
                        <div className="spacious-card-tags">
                          <span
                            className="spacious-tag"
                            style={{
                              backgroundColor: `${report.category.color}18`,
                              color: report.category.color,
                              borderColor: `${report.category.color}40`,
                            }}
                          >
                            {report.category.name}
                          </span>
                          <span className="spacious-tag spacious-tag--gray">
                            📍 Phường {report.ward}
                          </span>
                          <span className={`spacious-tag spacious-tag--status-${report.status}`}>
                            {REPORT_STATUS_META[report.status]?.label || report.status}
                          </span>
                          {report.priority === 'urgent' && (
                            <span className="spacious-tag spacious-tag--urgent">
                              🔥 Rất khẩn cấp
                            </span>
                          )}
                        </div>

                        <h3 className="spacious-card-title">{report.title}</h3>

                        <p className="spacious-card-summary">{report.summary}</p>

                        <div className="spacious-card-address">
                          <span>📌 {report.address}</span>
                        </div>
                      </div>
                    </div>

                    {/* Card Footer */}
                    <div className="spacious-card-footer">
                      <div className="spacious-footer-info">
                        <span className="spacious-interest-badge">
                          🔥 <strong>{report.interestCount}</strong> người đồng quan điểm
                        </span>
                        <span className="spacious-time-text">
                          🕒 Cập nhật: {formatDateTime(report.updatedAt)}
                        </span>
                      </div>

                      <div className="spacious-card-actions">
                        <Button
                          variant="secondary"
                          size="small"
                          onClick={(event: MouseEvent<HTMLButtonElement>) => openReport(report.id, event.currentTarget)}
                        >
                          ⚡ Xem nhanh
                        </Button>
                        <Link to={`/reports/${report.id}`} className="button-link primary" style={{ fontSize: '0.82rem', padding: '0.35rem 0.85rem' }}>
                          Chi tiết →
                        </Link>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <EmptyState
                title="Không tìm thấy phản ánh"
                description="Hãy thử đổi từ khóa tìm kiếm hoặc bấm Xóa bộ lọc."
                action={<Button onClick={clearFilters}>Xóa bộ lọc</Button>}
              />
            )}
          </div>
        )}
      </section>

      <div className="map-top-bar">
        <header className="floating-header">
          <Link className="brand" to={ROUTES.HOME} onClick={resetToHanoiCenter} aria-label="HANOI GUARD — Make Ha Noi Better">
            <LogoMark />
            <span><strong>HANOI GUARD</strong><small>Make Ha Noi Better</small></span>
          </Link>
          <MapSearch
            value={searchText}
            onChange={setSearchText}
            onSubmit={handleSearch}
            reports={reports}
            onSelectReport={handleSelectReport}
            onSelectLocation={handleSelectLocation}
          />
          <div className="header-actions">
            <NotificationCenter />
            <Link className="button-link secondary" to={ROUTES.INTRO} title="Trang Giới Thiệu — Khám phá nền tảng Hanoi Guard & 3 vai trò">
              🌿 Giới thiệu
            </Link>
            {(!user || user.role === 'CITIZEN') && (
              <>
                <Link className="button-link secondary" to={`${ROUTES.MY_REPORTS}?tab=following`} title="Xem danh sách phản ánh bạn đang quan tâm & theo dõi">
                  ⭐ Đang quan tâm ({reports.filter((r) => r.isInterested).length})
                </Link>
                <Link className="button-link secondary" to={ROUTES.MY_REPORTS} title="Xem các phản ánh bạn đã gửi">
                  📁 Phản ánh của tôi
                </Link>
              </>
            )}
            {user?.role === 'ADMIN' && (
              <Link to={ROUTES.ADMIN_REPORTS} className="button-link primary" style={{ background: '#1E3A2B', color: '#FFF' }}>
                🏛️ Portal Quản Trị
              </Link>
            )}
            {user?.role === 'STAFF' && (
              <Link to={ROUTES.STAFF_TASKS} className="button-link primary" style={{ background: '#047857', color: '#FFF' }}>
                👷 Portal Cán Bộ
              </Link>
            )}
            <Button variant="secondary" className="list-toggle" onClick={() => setMapMode((value) => value === 'map' ? 'list' : 'map')}>
              {mapMode === 'map' ? 'Danh sách' : 'Bản đồ'}
            </Button>
            <Link className="button-link primary report-cta" to={ROUTES.CREATE_REPORT}>Phản ánh tại đây</Link>
            {user ? (
              <div className="user-header-menu" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <span className="login-link" style={{ fontWeight: 700 }}>
                  {user.role === 'ADMIN' ? '🏛️' : user.role === 'STAFF' ? '👷' : '👤'} {user.fullName}
                </span>
                <button
                  type="button"
                  onClick={logout}
                  style={{
                    padding: '0.3rem 0.6rem',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    borderRadius: '0.35rem',
                    border: '1px solid #EF4444',
                    background: '#FEF2F2',
                    color: '#DC2626',
                    cursor: 'pointer'
                  }}
                  title="Đăng xuất tài khoản"
                >
                  🚪 Đăng xuất
                </button>
              </div>
            ) : (
              <Link className="login-link" to={`${ROUTES.LOGIN}?returnUrl=${encodeURIComponent(ROUTES.HOME)}`}>Đăng nhập</Link>
            )}
          </div>
        </header>

        <MapFilters
          categories={mapCategories}
          reports={reports}
          selectedCategoryId={selectedCategory}
          onSelect={selectCategory}
        />
      </div>

      {mapMode === 'map' ? (
        <aside className="map-tool-stack" aria-label="Công cụ bản đồ">
          <button type="button" className="map-tool-button" onClick={() => map?.zoomIn()} aria-label="Phóng to" title="Phóng to">＋</button>
          <button type="button" className="map-tool-button" onClick={() => map?.zoomOut()} aria-label="Thu nhỏ" title="Thu nhỏ">−</button>
          <button type="button" className="map-tool-button" onClick={locateUser} aria-label="Dùng vị trí hiện tại" title="Dùng vị trí hiện tại" aria-busy={isLocating}>{isLocating ? '…' : '⌖'}</button>
          <button
            type="button"
            className="map-tool-button"
            onClick={resetToHanoiCenter}
            aria-label="Về trung tâm Hà Nội"
            title="Dẫn bản đồ về trung tâm Hà Nội"
            style={{ fontSize: '0.82rem', fontWeight: 800, color: '#1e3a2b' }}
          >
            HN
          </button>
        </aside>
      ) : null}

      <aside className="map-legend" aria-label="Chú giải Bubble">
        <strong>Ngôn ngữ Bubble</strong>
        <span><i className="legend-core" /> Màu lõi: danh mục</span>
        <span><i className="legend-ring" /> Viền: mức ưu tiên</span>
        <span><i className="legend-size">24</i> Số và cỡ: đồng quan điểm</span>
        <small>Cluster nền tối hiển thị số phản ánh.</small>
      </aside>

      <div className="map-status-pill" aria-live="polite">
        <span className="status-dot" />
        <span style={{ fontWeight: 700, color: '#1e3a2b' }}>📍 Hà Nội (Thủ đô)</span>
        {isInitialLoading ? <span>· Đang tải dữ liệu…</span> : <>· <strong>{filteredReports.length}</strong> phản ánh</>}
        {viewport ? <span>· Zoom {viewport.zoom}</span> : <span>· Đang khởi tạo</span>}
        {tileErrorCount > 0 ? <span className="tile-warning">· {tileErrorCount} tile lỗi</span> : null}
      </div>

      {!isInitialLoading && filteredReports.length === 0 && mapMode === 'map' ? (
        <div className="map-empty-card">
          <EmptyState
            title="Không có phản ánh trong vùng/bộ lọc"
            description="Xóa bộ lọc hoặc tạo phản ánh mới tại vị trí đang xem."
            action={<Button onClick={clearFilters}>Xóa bộ lọc</Button>}
          />
        </div>
      ) : null}

      {selectedReport ? (
        <StorySheet
          report={selectedReport}
          hasPrevious={selectedIndex > 0}
          hasNext={selectedIndex < filteredReports.length - 1}
          onPrevious={() => navigateReport(-1)}
          onNext={() => navigateReport(1)}
          onClose={closeSheet}
          onToggleInterest={toggleInterest}
          isInterestPending={isInterestPending}
        />
      ) : null}
    </main>
  );
}
