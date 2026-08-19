import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
  type KeyboardEvent,
} from 'react';
import { HANOI_PLACES, type HanoiPlace } from '@/constants/hanoi-places';
import { REPORT_STATUS_META } from '@/constants/report-status';
import type { StoryReport } from '@/types/report.types';
import { isReportCodeMatch, matchesVietnameseQuery } from '@/utils/vietnamese-search';

export interface SearchedLocationTarget {
  name: string;
  address?: string;
  lat: number;
  lng: number;
  zoom?: number;
  type?: 'street' | 'landmark' | 'district' | 'ward' | 'geocoded';
}

interface MapSearchProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  reports?: StoryReport[];
  onSelectReport?: (reportId: string) => void;
  onSelectLocation?: (location: SearchedLocationTarget) => void;
}

interface GeocodedResult {
  id: string;
  name: string;
  displayName: string;
  lat: number;
  lng: number;
}

export function MapSearch({
  value,
  onChange,
  onSubmit,
  reports = [],
  onSelectReport,
  onSelectLocation,
}: MapSearchProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [isGeocoding, setIsGeocoding] = useState(false);
  const [onlineResults, setOnlineResults] = useState<GeocodedResult[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const geocodeTimeoutRef = useRef<number | null>(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  // Filter Matching Reports (Code, Title, Address, Category)
  const matchedReports = useMemo(() => {
    const query = value.trim();
    if (!query) return [];

    return reports
      .filter((report) => {
        const codeMatch = isReportCodeMatch(report.code, query);
        const titleMatch = matchesVietnameseQuery(report.title, query);
        const addressMatch = matchesVietnameseQuery(report.address, query);
        const wardMatch = matchesVietnameseQuery(report.ward, query);
        const categoryMatch = matchesVietnameseQuery(report.category.name, query);

        return codeMatch || titleMatch || addressMatch || wardMatch || categoryMatch;
      })
      .slice(0, 6);
  }, [reports, value]);

  // Filter Matching Hanoi Places (Streets, Landmarks, Districts)
  const matchedPlaces = useMemo(() => {
    const query = value.trim();
    if (!query) return [];

    return HANOI_PLACES.filter((place) => {
      const nameMatch = matchesVietnameseQuery(place.name, query);
      const districtMatch = matchesVietnameseQuery(place.district, query);
      const wardMatch = place.ward ? matchesVietnameseQuery(place.ward, query) : false;
      const keywordMatch = place.keywords.some((kw) => matchesVietnameseQuery(kw, query));

      return nameMatch || districtMatch || wardMatch || keywordMatch;
    }).slice(0, 6);
  }, [value]);

  // Debounced Nominatim Geocoding for Hanoi addresses
  useEffect(() => {
    const query = value.trim();
    if (geocodeTimeoutRef.current) window.clearTimeout(geocodeTimeoutRef.current);

    if (query.length < 3) {
      setOnlineResults([]);
      setIsGeocoding(false);
      return;
    }

    // Only geocode if user query has letters/numbers and we want additional online street lookup
    geocodeTimeoutRef.current = window.setTimeout(async () => {
      try {
        setIsGeocoding(true);
        const searchQuery = `${query}, Hà Nội, Việt Nam`;
        const res = await fetch(
          `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
            searchQuery,
          )}&viewbox=105.4,21.3,106.1,20.7&bounded=0&limit=3`,
          {
            headers: {
              'Accept-Language': 'vi',
            },
          },
        );
        if (!res.ok) throw new Error('Geocoding error');
        const data = await res.json();
        if (Array.isArray(data)) {
          const results: GeocodedResult[] = data.map((item, idx) => ({
            id: `geo-${idx}-${item.place_id || Date.now()}`,
            name: item.name || query,
            displayName: item.display_name,
            lat: parseFloat(item.lat),
            lng: parseFloat(item.lon),
          }));
          setOnlineResults(results);
        }
      } catch {
        // Fallback gracefully to offline Hanoi database
        setOnlineResults([]);
      } finally {
        setIsGeocoding(false);
      }
    }, 450);

    return () => {
      if (geocodeTimeoutRef.current) window.clearTimeout(geocodeTimeoutRef.current);
    };
  }, [value]);

  // Total list for keyboard navigation
  const allNavItems = useMemo(() => {
    const list: (
      | { kind: 'report'; data: StoryReport }
      | { kind: 'place'; data: HanoiPlace }
      | { kind: 'online'; data: GeocodedResult }
    )[] = [];

    matchedReports.forEach((r) => list.push({ kind: 'report', data: r }));
    matchedPlaces.forEach((p) => list.push({ kind: 'place', data: p }));
    onlineResults.forEach((o) => list.push({ kind: 'online', data: o }));
    return list;
  }, [matchedReports, matchedPlaces, onlineResults]);

  const handleSelectReport = (report: StoryReport) => {
    onChange(report.code);
    setIsOpen(false);
    if (onSelectReport) {
      onSelectReport(report.id);
    } else {
      onSubmit();
    }
  };

  const handleSelectPlace = (place: HanoiPlace) => {
    onChange(place.name);
    setIsOpen(false);
    if (onSelectLocation) {
      onSelectLocation({
        name: place.name,
        address: `${place.name}, ${place.district}, Hà Nội`,
        lat: place.coordinates.lat,
        lng: place.coordinates.lng,
        zoom: place.type === 'district' ? 14 : 16,
        type: place.type,
      });
    } else {
      onSubmit();
    }
  };

  const handleSelectOnline = (geo: GeocodedResult) => {
    onChange(geo.name);
    setIsOpen(false);
    if (onSelectLocation) {
      onSelectLocation({
        name: geo.name,
        address: geo.displayName,
        lat: geo.lat,
        lng: geo.lng,
        zoom: 16,
        type: 'geocoded',
      });
    } else {
      onSubmit();
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (!isOpen || allNavItems.length === 0) {
      if (e.key === 'ArrowDown') {
        setIsOpen(true);
      }
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % allNavItems.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (prev <= 0 ? allNavItems.length - 1 : prev - 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (activeIndex >= 0 && activeIndex < allNavItems.length) {
        const item = allNavItems[activeIndex];
        if (item.kind === 'report') handleSelectReport(item.data);
        else if (item.kind === 'place') handleSelectPlace(item.data);
        else if (item.kind === 'online') handleSelectOnline(item.data);
      } else {
        setIsOpen(false);
        onSubmit();
      }
    } else if (e.key === 'Escape') {
      setIsOpen(false);
    }
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsOpen(false);
    onSubmit();
  };

  const handleClear = () => {
    onChange('');
    setIsOpen(false);
    inputRef.current?.focus();
  };

  const hasSuggestions = allNavItems.length > 0;
  const isQueryTyped = value.trim().length > 0;

  return (
    <div className="map-search-wrapper" ref={containerRef}>
      <form className="map-search" role="search" onSubmit={handleSubmit}>
        <label className="sr-only" htmlFor="map-search-input">
          Tìm mã phản ánh, tên đường phố, địa danh hoặc khu vực tại Hà Nội
        </label>
        <span className="search-icon" aria-hidden="true">
          🔍
        </span>
        <input
          ref={inputRef}
          id="map-search-input"
          value={value}
          onChange={(e: ChangeEvent<HTMLInputElement>) => {
            onChange(e.target.value);
            setIsOpen(true);
            setActiveIndex(-1);
          }}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder="Tìm mã (HN-2026...), phố xá, địa điểm..."
          autoComplete="off"
          aria-expanded={isOpen}
          aria-autocomplete="list"
        />

        {isGeocoding && <span className="search-loading-spinner" title="Đang tìm vị trí..." />}

        {isQueryTyped && (
          <button
            type="button"
            className="search-clear-btn"
            onClick={handleClear}
            aria-label="Xóa nội dung tìm kiếm"
            title="Xóa tìm kiếm"
          >
            ✕
          </button>
        )}

        <button type="submit" aria-label="Tìm kiếm" className="search-submit-btn">
          Tìm
        </button>
      </form>

      {/* Autocomplete Dropdown Popover */}
      {isOpen && isQueryTyped && (
        <div className="search-popover-dropdown" role="listbox" id="map-search-suggestions">
          {/* Quick Category Tabs Header */}
          <div className="search-dropdown-header">
            <span>
              💡 Kết quả tìm kiếm cho &ldquo;<strong>{value.trim()}</strong>&rdquo;
            </span>
            <span className="search-results-count">
              {matchedReports.length} phản ánh · {matchedPlaces.length + onlineResults.length} địa
              điểm
            </span>
          </div>

          <div className="search-dropdown-scrollable">
            {/* 1. MATCHED REPORTS SECTION (CODE & PROBLEM) */}
            {matchedReports.length > 0 && (
              <div className="search-group">
                <div className="search-group-title">
                  <span>⚡ Phản Ánh &amp; Mã Vấn Đề</span>
                  <span className="group-count">{matchedReports.length}</span>
                </div>
                <div className="search-items-list">
                  {matchedReports.map((report, idx) => {
                    const statusMeta = REPORT_STATUS_META[report.status];
                    const isSelected =
                      activeIndex ===
                      allNavItems.findIndex(
                        (item) => item.kind === 'report' && item.data.id === report.id,
                      );
                    return (
                      <div
                        key={report.id}
                        role="option"
                        aria-selected={isSelected}
                        className={`search-result-item search-result-item--report ${
                          isSelected ? 'is-active' : ''
                        }`}
                        onClick={() => handleSelectReport(report)}
                      >
                        <div className="result-item-left">
                          <span
                            className="result-category-icon"
                            style={{
                              backgroundColor: `${report.category.color}20`,
                              borderColor: report.category.color,
                            }}
                          >
                            📍
                          </span>
                        </div>
                        <div className="result-item-center">
                          <div className="result-code-row">
                            <span className="report-code-badge">{report.code}</span>
                            <span className={`report-status-badge status-${report.status}`}>
                              {statusMeta?.label || report.status}
                            </span>
                          </div>
                          <strong className="result-title">{report.title}</strong>
                          <span className="result-address">
                            🗺️ {report.address} · {report.ward}
                          </span>
                        </div>
                        <div className="result-item-right">
                          <span className="jump-hint">Mở chi tiết →</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 2. MATCHED HANOI STREETS & PLACES (LOCAL DATASET) */}
            {matchedPlaces.length > 0 && (
              <div className="search-group">
                <div className="search-group-title">
                  <span>📍 Phố Xá &amp; Địa Điểm Hà Nội</span>
                  <span className="group-count">{matchedPlaces.length}</span>
                </div>
                <div className="search-items-list">
                  {matchedPlaces.map((place) => {
                    const isSelected =
                      activeIndex ===
                      allNavItems.findIndex(
                        (item) => item.kind === 'place' && item.data.id === place.id,
                      );
                    const icon =
                      place.type === 'street'
                        ? '🛣️'
                        : place.type === 'landmark'
                          ? '🏛️'
                          : place.type === 'district'
                            ? '🏙️'
                            : '📍';
                    return (
                      <div
                        key={place.id}
                        role="option"
                        aria-selected={isSelected}
                        className={`search-result-item search-result-item--place ${
                          isSelected ? 'is-active' : ''
                        }`}
                        onClick={() => handleSelectPlace(place)}
                      >
                        <div className="result-item-left">
                          <span className="place-type-icon">{icon}</span>
                        </div>
                        <div className="result-item-center">
                          <div className="place-name-row">
                            <strong className="place-name">{place.name}</strong>
                            <span className="place-type-tag">
                              {place.type === 'street'
                                ? 'Đường phố'
                                : place.type === 'landmark'
                                  ? 'Địa danh'
                                  : place.type === 'district'
                                    ? 'Quận'
                                    : 'Khu vực'}
                            </span>
                          </div>
                          <span className="result-address">
                            {place.ward ? `Phường ${place.ward}, ` : ''}Quận {place.district}, Hà
                            Nội
                          </span>
                        </div>
                        <div className="result-item-right">
                          <span className="jump-hint jump-hint--map">Bay tới vị trí 🗺️</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 3. ONLINE GEOCODING RESULTS (NOMINATIM / OSM) */}
            {onlineResults.length > 0 && (
              <div className="search-group">
                <div className="search-group-title">
                  <span>🌐 Địa Chỉ Bản Đồ (Trực Tuyến)</span>
                  <span className="group-count">{onlineResults.length}</span>
                </div>
                <div className="search-items-list">
                  {onlineResults.map((geo) => {
                    const isSelected =
                      activeIndex ===
                      allNavItems.findIndex(
                        (item) => item.kind === 'online' && item.data.id === geo.id,
                      );
                    return (
                      <div
                        key={geo.id}
                        role="option"
                        aria-selected={isSelected}
                        className={`search-result-item search-result-item--online ${
                          isSelected ? 'is-active' : ''
                        }`}
                        onClick={() => handleSelectOnline(geo)}
                      >
                        <div className="result-item-left">
                          <span className="place-type-icon">📌</span>
                        </div>
                        <div className="result-item-center">
                          <strong className="place-name">{geo.name}</strong>
                          <span className="result-address">{geo.displayName}</span>
                        </div>
                        <div className="result-item-right">
                          <span className="jump-hint jump-hint--map">Đến vị trí 🧭</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 4. EMPTY STATE */}
            {!hasSuggestions && !isGeocoding && (
              <div className="search-empty-state">
                <span className="empty-icon">🔎</span>
                <strong>Không tìm thấy kết quả phù hợp</strong>
                <p>
                  Thử tìm theo mã (ví dụ: <code>HN-2026-00101</code> hoặc <code>00101</code>), tên
                  đường phố (ví dụ: <code>Tràng Tiền</code>, <code>Nguyễn Trãi</code>,{' '}
                  <code>Cầu Giấy</code>) hoặc địa danh.
                </p>
                <button
                  type="button"
                  className="btn-search-all"
                  onClick={() => {
                    setIsOpen(false);
                    onSubmit();
                  }}
                >
                  Tìm kiếm toàn bộ trên bản đồ ↵
                </button>
              </div>
            )}
          </div>

          {/* Footer Shortcuts Hint */}
          <div className="search-dropdown-footer">
            <span>
              Sử dụng phím <kbd>↑</kbd> <kbd>↓</kbd> để di chuyển, <kbd>Enter</kbd> để chọn,{' '}
              <kbd>Esc</kbd> để đóng
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
