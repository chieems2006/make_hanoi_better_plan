import { useCallback, useEffect, useMemo, useRef, useState, type MouseEvent } from 'react';
import type { Map as LeafletMap } from 'leaflet';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { ROUTES, ROUTE_QUERY_KEYS } from '@/constants/routes';
import { EmptyState } from '@/components/common/EmptyState';
import { MapFilters } from '@/components/map/MapFilters';
import { MapSearch } from '@/components/map/MapSearch';
import {
  HANOI_CENTER,
  ReportMap,
  type UserLocation,
  type ViewportSnapshot,
} from '@/components/map/ReportMap';
import { StorySheet } from '@/components/map/StorySheet/StorySheet';
import { useToast } from '@/components/ui/Toast';
import { useAuthStore } from '@/store/auth.store';
import { initialMapReports, mapCategories } from '@/services/mock/map.mock';
import type { StoryReport } from '@/types/report.types';
import '../pages.css';

function LogoMark() {
  return <span className="logo-mark" aria-hidden="true"><span /><span /><span /></span>;
}

function parseNumber(value: string | null, fallback: number): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function reportMatchesQuery(report: StoryReport, rawQuery: string): boolean {
  const query = rawQuery.trim().toLocaleLowerCase('vi-VN');
  if (!query) return true;
  return `${report.code} ${report.title} ${report.address} ${report.ward} ${report.category.name}`
    .toLocaleLowerCase('vi-VN')
    .includes(query);
}

export function HomePage() {
  const [reports, setReports] = useState<StoryReport[]>(initialMapReports);
  const [searchParams] = useSearchParams();
  const [searchText, setSearchText] = useState(searchParams.get(ROUTE_QUERY_KEYS.SEARCH) ?? '');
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
  const user = useAuthStore((state) => state.user);
  const { showToast } = useToast();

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
    () => Math.min(19, Math.max(10, Math.round(parseNumber(searchParams.get(ROUTE_QUERY_KEYS.ZOOM), 12)))),
    [],
  );

  useEffect(() => {
    const timer = window.setTimeout(() => setIsInitialLoading(false), 550);
    return () => window.clearTimeout(timer);
  }, []);

  const filteredReports = useMemo(
    () => reports.filter((report) => {
      const categoryMatches = selectedCategory === 'all' || report.category.id === selectedCategory;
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
      const next = new URLSearchParams(window.location.search);
      next.set(ROUTE_QUERY_KEYS.REPORT_ID, reportId);
      navigateWithParams(next, { state: { storySheetOpenedHere: true } });
    },
    [navigateWithParams],
  );

  const closeSheet = useCallback((): void => {
    const closingId = selectedReportId;
    const state = location.state;
    if (state && typeof state === 'object' && 'storySheetOpenedHere' in state) {
      navigate(-1);
    } else {
      const next = new URLSearchParams(window.location.search);
      next.delete(ROUTE_QUERY_KEYS.REPORT_ID);
      navigateWithParams(next, { replace: true });
    }

    window.setTimeout(() => {
      if (lastTriggerRef.current) {
        lastTriggerRef.current.focus();
        return;
      }
      if (!closingId) return;
      const bubbleCore = document.querySelector<HTMLElement>(`[data-report-id="${closingId}"]`);
      bubbleCore?.closest<HTMLElement>('.leaflet-marker-icon')?.focus();
    }, 120);
  }, [location.state, navigate, navigateWithParams, selectedReportId]);

  const navigateReport = (direction: -1 | 1): void => {
    const nextReport = filteredReports[selectedIndex + direction];
    if (!nextReport) return;
    const next = new URLSearchParams(window.location.search);
    next.set(ROUTE_QUERY_KEYS.REPORT_ID, nextReport.id);
    navigateWithParams(next, { replace: true, state: location.state });
  };

  const toggleInterest = (): void => {
    if (!selectedReport || isInterestPending) return;
    if (!user) {
      navigate(`${ROUTES.LOGIN}?returnUrl=${encodeURIComponent(`${ROUTES.HOME}?${ROUTE_QUERY_KEYS.REPORT_ID}=${selectedReport.id}`)}`);
      return;
    }

    const snapshot = reports;
    setIsInterestPending(true);
    setReports((current) => current.map((report) => report.id === selectedReport.id
      ? {
          ...report,
          isInterested: !report.isInterested,
          interestCount: Math.max(0, report.interestCount + (report.isInterested ? -1 : 1)),
          version: report.version + 1,
        }
      : report));

    window.setTimeout(() => {
      const shouldFail = false;
      if (shouldFail) {
        setReports(snapshot);
        showToast('Không thể cập nhật đồng quan điểm. Dữ liệu đã được khôi phục.', 'error');
      } else {
        showToast('Đã cập nhật số và kích thước Bubble.', 'success');
      }
      setIsInterestPending(false);
    }, 450);
  };

  const handleViewportChange = useCallback(
    (nextViewport: ViewportSnapshot): void => {
      setViewport(nextViewport);
      const next = new URLSearchParams(window.location.search);
      next.set(ROUTE_QUERY_KEYS.LATITUDE, nextViewport.centerLat.toFixed(5));
      next.set(ROUTE_QUERY_KEYS.LONGITUDE, nextViewport.centerLng.toFixed(5));
      next.set(ROUTE_QUERY_KEYS.ZOOM, String(nextViewport.zoom));
      navigateWithParams(next, { replace: true, state: location.state });
    },
    [location.state, navigateWithParams],
  );

  const selectCategory = (categoryId: string): void => {
    const next = new URLSearchParams(window.location.search);
    if (categoryId === 'all') next.delete(ROUTE_QUERY_KEYS.CATEGORY);
    else next.set(ROUTE_QUERY_KEYS.CATEGORY, categoryId);
    next.delete(ROUTE_QUERY_KEYS.REPORT_ID);
    navigateWithParams(next, { replace: true });
  };

  const handleSearch = (): void => {
    const next = new URLSearchParams(window.location.search);
    const query = searchText.trim();
    if (query) next.set(ROUTE_QUERY_KEYS.SEARCH, query);
    else next.delete(ROUTE_QUERY_KEYS.SEARCH);
    navigateWithParams(next, { replace: true, state: location.state });

    if (!query) return;
    const match = reports.find((report) => {
      const categoryMatches = selectedCategory === 'all' || report.category.id === selectedCategory;
      return categoryMatches && reportMatchesQuery(report, query);
    });
    if (!match) {
      showToast('Không tìm thấy phản ánh phù hợp trong dữ liệu hiện tại.', 'warning');
      return;
    }
    map?.flyTo([match.publicLocation.lat, match.publicLocation.lng], 16, { duration: 0.55 });
    openReport(match.id, null);
  };

  const clearFilters = (): void => {
    setSearchText('');
    const next = new URLSearchParams(window.location.search);
    [ROUTE_QUERY_KEYS.CATEGORY, ROUTE_QUERY_KEYS.SEARCH, ROUTE_QUERY_KEYS.REPORT_ID].forEach((key) => next.delete(key));
    navigateWithParams(next, { replace: true });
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
            onOpenReport={openReport}
            onMapReady={setMap}
            onViewportChange={handleViewportChange}
            onTileError={handleTileError}
            initialCenter={initialCenter}
            initialZoom={initialZoom}
          />
        ) : (
          <div className="fallback-list-panel fallback-list-panel--full">
            <div className="fallback-heading">
              <div>
                <span className="eyebrow">Danh sách dự phòng</span>
                <h2>Phản ánh theo cùng bộ lọc</h2>
                <p>Chế độ này vẫn dùng được khi bản đồ hoặc tile gặp lỗi.</p>
              </div>
              <Button variant="secondary" onClick={() => setMapMode('map')}>Quay lại bản đồ</Button>
            </div>
            {filteredReports.length ? (
              <div className="fallback-list">
                {filteredReports.map((report) => (
                  <button
                    key={report.id}
                    type="button"
                    className="fallback-report-card"
                    onClick={(event: MouseEvent<HTMLButtonElement>) => openReport(report.id, event.currentTarget)}
                  >
                    <img src={report.coverImage?.url} alt="" />
                    <span className="fallback-color" style={{ background: report.category.color }} />
                    <div>
                      <strong>{report.title}</strong>
                      <span>{report.category.name} · {report.ward}</span>
                      <small>{report.interestCount} người đồng quan điểm · {report.code}</small>
                    </div>
                  </button>
                ))}
              </div>
            ) : (
              <EmptyState
                title="Không có phản ánh"
                description="Hãy xóa bộ lọc hoặc tạo phản ánh tại vị trí này."
                action={<Button onClick={clearFilters}>Xóa bộ lọc</Button>}
              />
            )}
          </div>
        )}
      </section>

      <header className="floating-header">
        <Link className="brand" to={ROUTES.HOME} aria-label="Make HN Better — về bản đồ">
          <LogoMark />
          <span><strong>Make HN Better</strong><small>Hanoi Garden Story Map</small></span>
        </Link>
        <MapSearch value={searchText} onChange={setSearchText} onSubmit={handleSearch} />
        <div className="header-actions">
          <Button variant="secondary" className="list-toggle" onClick={() => setMapMode((value) => value === 'map' ? 'list' : 'map')}>
            {mapMode === 'map' ? 'Danh sách' : 'Bản đồ'}
          </Button>
          <Link className="button-link primary report-cta" to={ROUTES.CREATE_REPORT}>Phản ánh tại đây</Link>
          {user ? (
            <span className="login-link">{user.fullName}</span>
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

      {mapMode === 'map' ? (
        <aside className="map-tool-stack" aria-label="Công cụ bản đồ">
          <button type="button" className="map-tool-button" onClick={() => map?.zoomIn()} aria-label="Phóng to">＋</button>
          <button type="button" className="map-tool-button" onClick={() => map?.zoomOut()} aria-label="Thu nhỏ">−</button>
          <button type="button" className="map-tool-button" onClick={locateUser} aria-label="Dùng vị trí hiện tại" aria-busy={isLocating}>{isLocating ? '…' : '⌖'}</button>
          <button type="button" className="map-tool-button" onClick={() => map?.flyTo(HANOI_CENTER, 12, { duration: 0.55 })} aria-label="Về trung tâm Hà Nội">HN</button>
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
        {isInitialLoading ? <span>Đang tải dữ liệu bản đồ…</span> : <><strong>{filteredReports.length}</strong> phản ánh</>}
        {viewport ? <span>· Zoom {viewport.zoom} · bounds đã cập nhật</span> : <span>· Đang khởi tạo bản đồ</span>}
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
