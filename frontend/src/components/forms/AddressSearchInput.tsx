import { useState, useEffect, useRef, useMemo, type KeyboardEvent, type FormEvent } from 'react';
import { HANOI_PLACES, type HanoiPlace } from '@/constants/hanoi-places';
import {
  matchesVietnameseQuery,
  parseHanoiAddressComponents,
} from '@/utils/vietnamese-search';

export interface AddressSearchResult {
  address: string;
  district: string;
  wardName: string;
  lat: number;
  lng: number;
  placeType?: 'street' | 'landmark' | 'district' | 'ward' | 'geocoded';
}

interface AddressSearchInputProps {
  value: string;
  district?: string;
  wardName?: string;
  onChangeAddress: (address: string) => void;
  onSelectLocation: (result: AddressSearchResult) => void;
  placeholder?: string;
  hasError?: boolean;
  errorMessage?: string;
  id?: string;
}

interface GeocodedOnlinePlace {
  placeId: string;
  displayName: string;
  lat: number;
  lng: number;
  road?: string;
  suburb?: string;
  quarter?: string;
  cityDistrict?: string;
}

export function AddressSearchInput({
  value,
  district,
  wardName,
  onChangeAddress,
  onSelectLocation,
  placeholder = 'Nhập số nhà, tên đường phố, địa danh (ấn Enter hoặc bấm 🔍 để ghim)...',
  hasError = false,
  errorMessage,
  id = 'address-search-input',
}: AddressSearchInputProps) {
  const [inputValue, setInputValue] = useState(value);
  const [isOpen, setIsOpen] = useState(false);
  const [isSearchingOnline, setIsSearchingOnline] = useState(false);
  const [onlineResults, setOnlineResults] = useState<GeocodedOnlinePlace[]>([]);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [searchSuccessNotice, setSearchSuccessNotice] = useState<string | null>(null);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const debounceTimerRef = useRef<number | null>(null);

  // Synchronize internal input value with external value
  useEffect(() => {
    setInputValue(value);
  }, [value]);

  // Offline matching from HANOI_PLACES
  const localPlaceResults = useMemo(() => {
    const query = inputValue.trim();
    if (!query) {
      // Show top curated spots in Hanoi when focused with empty query
      return HANOI_PLACES.slice(0, 6);
    }

    return HANOI_PLACES.filter((place) => {
      const matchName = matchesVietnameseQuery(place.name, query);
      const matchDistrict = matchesVietnameseQuery(place.district, query);
      const matchWard = place.ward ? matchesVietnameseQuery(place.ward, query) : false;
      const matchKeywords = place.keywords.some((kw) => matchesVietnameseQuery(kw, query));
      return matchName || matchDistrict || matchWard || matchKeywords;
    }).slice(0, 8);
  }, [inputValue]);

  // Online Geocoding with debounce (Nominatim for Hanoi)
  useEffect(() => {
    const query = inputValue.trim();
    if (query.length < 3) {
      setOnlineResults([]);
      setIsSearchingOnline(false);
      return;
    }

    if (debounceTimerRef.current) {
      window.clearTimeout(debounceTimerRef.current);
    }

    debounceTimerRef.current = window.setTimeout(async () => {
      setIsSearchingOnline(true);
      try {
        const searchQuery = query.toLowerCase().includes('hà nội') || query.toLowerCase().includes('ha noi')
          ? query
          : `${query}, Hà Nội, Việt Nam`;

        const endpoint = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
          searchQuery
        )}&addressdetails=1&limit=5&countrycodes=vn&viewbox=105.2,21.5,106.1,20.6&bounded=0`;

        const response = await fetch(endpoint, {
          headers: {
            'Accept-Language': 'vi,en;q=0.9',
          },
        });

        if (!response.ok) throw new Error('Geocoding network error');
        const data = await response.json();

        if (Array.isArray(data)) {
          const mapped: GeocodedOnlinePlace[] = data.map((item: {
            place_id: number;
            display_name: string;
            lat: string;
            lon: string;
            address?: {
              road?: string;
              suburb?: string;
              quarter?: string;
              city_district?: string;
              county?: string;
            };
          }) => ({
            placeId: String(item.place_id),
            displayName: item.display_name,
            lat: parseFloat(item.lat),
            lng: parseFloat(item.lon),
            road: item.address?.road,
            suburb: item.address?.suburb,
            quarter: item.address?.quarter,
            cityDistrict: item.address?.city_district || item.address?.county,
          }));
          setOnlineResults(mapped);
        } else {
          setOnlineResults([]);
        }
      } catch {
        setOnlineResults([]);
      } finally {
        setIsSearchingOnline(false);
      }
    }, 380);

    return () => {
      if (debounceTimerRef.current) {
        window.clearTimeout(debounceTimerRef.current);
      }
    };
  }, [inputValue]);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const totalResults = localPlaceResults.length + onlineResults.length;

  const handleSelectLocalPlace = (place: HanoiPlace) => {
    const fullAddress = `${place.name}, Phường ${place.ward || 'Tràng Tiền'}, Quận ${place.district}, Hà Nội`;
    const districtName = place.district || 'Hoàn Kiếm';
    const ward = place.ward || 'Tràng Tiền';

    setInputValue(fullAddress);
    onChangeAddress(fullAddress);
    onSelectLocation({
      address: fullAddress,
      district: districtName,
      wardName: ward,
      lat: place.coordinates.lat,
      lng: place.coordinates.lng,
      placeType: place.type,
    });
    setIsOpen(false);
    showNotice(`📍 Đã ghim: ${place.name} (Phường ${ward}, Quận ${districtName})`);
  };

  const handleSelectOnlinePlace = (place: GeocodedOnlinePlace) => {
    const parsed = parseHanoiAddressComponents(place.displayName);
    const resolvedDistrict = place.cityDistrict || parsed.district || 'Hoàn Kiếm';
    const resolvedWard = place.quarter || place.suburb || parsed.ward || 'Tràng Tiền';
    const cleanAddress = place.displayName.replace(/, Vietnam|, Việt Nam/gi, '').trim();

    setInputValue(cleanAddress);
    onChangeAddress(cleanAddress);
    onSelectLocation({
      address: cleanAddress,
      district: resolvedDistrict,
      wardName: resolvedWard,
      lat: place.lat,
      lng: place.lng,
      placeType: 'geocoded',
    });
    setIsOpen(false);
    showNotice(`📍 Đã ghim: ${cleanAddress.split(',')[0]} (Phường ${resolvedWard}, Quận ${resolvedDistrict})`);
  };

  const showNotice = (msg: string) => {
    setSearchSuccessNotice(msg);
    setTimeout(() => setSearchSuccessNotice(null), 3500);
  };

  const executeImmediateSearch = () => {
    const query = inputValue.trim();
    if (!query) return;

    // 1. Try local place first
    const matchedPlace = HANOI_PLACES.find((p) => {
      const matchName = matchesVietnameseQuery(p.name, query);
      const matchDistrict = matchesVietnameseQuery(p.district, query);
      const matchKeywords = p.keywords.some((kw) => matchesVietnameseQuery(kw, query));
      return matchName || matchDistrict || matchKeywords;
    });

    if (matchedPlace) {
      handleSelectLocalPlace(matchedPlace);
      return;
    }

    // 2. If online results available, take top result
    if (onlineResults.length > 0) {
      handleSelectOnlinePlace(onlineResults[0]);
      return;
    }

    // 3. Fallback: Parse components and trigger search
    const parsed = parseHanoiAddressComponents(query);
    const closestDistrict = HANOI_PLACES.find(
      (p) => matchesVietnameseQuery(p.district, parsed.district)
    ) || HANOI_PLACES[0];

    onChangeAddress(query);
    onSelectLocation({
      address: query,
      district: parsed.district,
      wardName: parsed.ward,
      lat: closestDistrict.coordinates.lat,
      lng: closestDistrict.coordinates.lng,
      placeType: 'street',
    });
    setIsOpen(false);
    showNotice(`📍 Đã nhận diện: Phường ${parsed.ward}, Quận ${parsed.district}`);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (!isOpen && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      setIsOpen(true);
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev < totalResults - 1 ? prev + 1 : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (prev > 0 ? prev - 1 : totalResults - 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (activeIndex >= 0) {
        if (activeIndex < localPlaceResults.length) {
          handleSelectLocalPlace(localPlaceResults[activeIndex]);
        } else {
          const onlineIdx = activeIndex - localPlaceResults.length;
          if (onlineResults[onlineIdx]) {
            handleSelectOnlinePlace(onlineResults[onlineIdx]);
          }
        }
      } else {
        executeImmediateSearch();
      }
    } else if (e.key === 'Escape') {
      setIsOpen(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    executeImmediateSearch();
  };

  const handleClear = () => {
    setInputValue('');
    onChangeAddress('');
    setOnlineResults([]);
    inputRef.current?.focus();
  };

  return (
    <div
      ref={containerRef}
      className="address-smart-search-wrapper"
      style={{ position: 'relative', width: '100%' }}
    >
      <form
        onSubmit={handleSubmit}
        className={`address-search-bar-inner ${hasError ? 'has-error' : ''}`}
        style={{
          display: 'flex',
          alignItems: 'center',
          background: '#ffffff',
          border: hasError ? '2px solid #ef4444' : '2px solid #1e3a2b',
          borderRadius: '0.65rem',
          padding: '0.25rem 0.4rem 0.25rem 0.75rem',
          gap: '0.5rem',
          boxShadow: '0 2px 8px rgba(30, 58, 43, 0.08)',
          transition: 'all 0.2s ease',
        }}
      >
        <span style={{ fontSize: '1.1rem', color: '#1e3a2b', flexShrink: 0 }} aria-hidden="true">
          📍
        </span>

        <input
          ref={inputRef}
          id={id}
          type="text"
          value={inputValue}
          onChange={(e) => {
            setInputValue(e.target.value);
            onChangeAddress(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          aria-label="Tìm kiếm địa chỉ, số nhà, phố xá tại Hà Nội"
          autoComplete="off"
          style={{
            flex: 1,
            border: 'none',
            outline: 'none',
            fontSize: '0.92rem',
            color: '#0f172a',
            padding: '0.45rem 0',
            fontWeight: 500,
            background: 'transparent',
          }}
        />

        {isSearchingOnline && (
          <span
            style={{
              fontSize: '0.75rem',
              color: '#64748b',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              paddingRight: '4px',
            }}
          >
            <span className="search-spinner-tiny" />
            <span>Đang tìm…</span>
          </span>
        )}

        {inputValue && (
          <button
            type="button"
            onClick={handleClear}
            aria-label="Xóa địa chỉ"
            title="Xóa ô nhập"
            style={{
              background: '#f1f5f9',
              border: 'none',
              borderRadius: '50%',
              width: '24px',
              height: '24px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '0.75rem',
              color: '#64748b',
              cursor: 'pointer',
              flexShrink: 0,
            }}
          >
            ✕
          </button>
        )}

        <button
          type="submit"
          title="Tìm kiếm & Bay ghim tới vị trí (Enter)"
          style={{
            background: '#1e3a2b',
            color: '#ffffff',
            border: 'none',
            borderRadius: '0.5rem',
            padding: '0.45rem 0.9rem',
            fontSize: '0.85rem',
            fontWeight: 700,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '0.35rem',
            flexShrink: 0,
            transition: 'background 0.15s ease',
          }}
        >
          <span>🔍</span>
          <span>Tìm & Ghim</span>
        </button>
      </form>

      {/* Auto-filled District & Ward Badges Hint */}
      {(district || wardName) && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            marginTop: '0.4rem',
            fontSize: '0.78rem',
            color: '#475569',
          }}
        >
          <span style={{ color: '#059669', fontWeight: 700 }}>✓ Đã nhận diện tự động:</span>
          {district && (
            <span
              style={{
                background: '#e0f2fe',
                color: '#0369a1',
                padding: '0.15rem 0.55rem',
                borderRadius: '1rem',
                fontWeight: 700,
              }}
            >
              🏛️ Quận/Huyện: {district}
            </span>
          )}
          {wardName && (
            <span
              style={{
                background: '#f0fdf4',
                color: '#166534',
                padding: '0.15rem 0.55rem',
                borderRadius: '1rem',
                fontWeight: 700,
              }}
            >
              🏡 Phường/Xã: {wardName}
            </span>
          )}
        </div>
      )}

      {/* Success Floating Toast Notice */}
      {searchSuccessNotice && (
        <div
          style={{
            marginTop: '0.35rem',
            background: '#ecfdf5',
            color: '#065f46',
            border: '1px solid #a7f3d0',
            padding: '0.35rem 0.75rem',
            borderRadius: '0.4rem',
            fontSize: '0.8rem',
            fontWeight: 600,
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            animation: 'fadeIn 0.2s ease',
          }}
        >
          <span>{searchSuccessNotice}</span>
        </div>
      )}

      {/* Field Error Message */}
      {hasError && errorMessage && (
        <small className="field-error" style={{ display: 'block', marginTop: '0.3rem', color: '#ef4444', fontWeight: 600 }}>
          {errorMessage}
        </small>
      )}

      {/* Autocomplete Dropdown Popover */}
      {isOpen && (
        <div
          className="search-popover-dropdown"
          style={{
            position: 'absolute',
            top: 'calc(100% + 6px)',
            left: 0,
            right: 0,
            width: '100%',
            maxWidth: '100%',
            background: '#ffffff',
            borderRadius: '0.85rem',
            boxShadow: '0 12px 32px rgba(15, 35, 25, 0.22), 0 2px 8px rgba(0, 0, 0, 0.08)',
            border: '1px solid #d1e2d9',
            zIndex: 1500,
            overflow: 'hidden',
          }}
        >
          <div className="search-dropdown-header">
            <div>
              <strong>Gợi ý địa chỉ Hà Nội</strong>
              <span style={{ marginLeft: '0.4rem', color: '#64748b', fontSize: '0.72rem' }}>
                (Chọn để tự động ghim & điền quận/phường)
              </span>
            </div>
            <span className="search-results-count">{totalResults} kết quả</span>
          </div>

          <div className="search-dropdown-scrollable" style={{ maxHeight: '340px', overflowY: 'auto' }}>
            {/* Group 1: Local Curated Hanoi Places */}
            {localPlaceResults.length > 0 && (
              <div className="search-group">
                <div className="search-group-title">
                  <span>🏛️ Tuyến phố & Địa danh biểu tượng Hà Nội</span>
                  <span>({localPlaceResults.length})</span>
                </div>
                {localPlaceResults.map((place, idx) => {
                  const isCurrentActive = activeIndex === idx;
                  return (
                    <div
                      key={place.id}
                      className={`search-result-item ${isCurrentActive ? 'is-active' : ''}`}
                      onClick={() => handleSelectLocalPlace(place)}
                      onMouseEnter={() => setActiveIndex(idx)}
                      style={{ cursor: 'pointer' }}
                    >
                      <div className="result-item-left">
                        <span className="place-type-icon">
                          {place.type === 'street'
                            ? '🛣️'
                            : place.type === 'landmark'
                            ? '🏛️'
                            : place.type === 'district'
                            ? '🏢'
                            : '📍'}
                        </span>
                      </div>
                      <div className="result-item-center">
                        <div className="place-name-row">
                          <strong className="place-name">{place.name}</strong>
                          <span className="place-type-tag">
                            {place.type === 'street'
                              ? 'Tuyến phố'
                              : place.type === 'landmark'
                              ? 'Địa danh'
                              : place.type === 'district'
                              ? 'Quận/Huyện'
                              : 'Phường/Xã'}
                          </span>
                        </div>
                        <span className="result-address">
                          Quận {place.district} {place.ward ? `· Phường ${place.ward}` : ''}
                        </span>
                      </div>
                      <div className="result-item-right">
                        <span className="fly-to-btn" style={{ fontSize: '0.75rem', color: '#059669', fontWeight: 700 }}>
                          Ghim vị trí ↵
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Group 2: Online Geocoding Results */}
            {onlineResults.length > 0 && (
              <div className="search-group">
                <div className="search-group-title">
                  <span>🌐 Địa chỉ chi tiết từ bản đồ trực tuyến</span>
                  <span>({onlineResults.length})</span>
                </div>
                {onlineResults.map((place, idx) => {
                  const itemIndex = localPlaceResults.length + idx;
                  const isCurrentActive = activeIndex === itemIndex;
                  return (
                    <div
                      key={place.placeId}
                      className={`search-result-item ${isCurrentActive ? 'is-active' : ''}`}
                      onClick={() => handleSelectOnlinePlace(place)}
                      onMouseEnter={() => setActiveIndex(itemIndex)}
                      style={{ cursor: 'pointer' }}
                    >
                      <div className="result-item-left">
                        <span className="place-type-icon" style={{ background: '#e0f2fe' }}>
                          🗺️
                        </span>
                      </div>
                      <div className="result-item-center">
                        <strong className="place-name" style={{ fontSize: '0.85rem' }}>
                          {place.displayName.split(',')[0]}
                        </strong>
                        <span className="result-address" style={{ fontSize: '0.75rem' }}>
                          {place.displayName}
                        </span>
                      </div>
                      <div className="result-item-right">
                        <span className="fly-to-btn" style={{ fontSize: '0.75rem', color: '#0369a1', fontWeight: 700 }}>
                          Ghim ↵
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {totalResults === 0 && (
              <div className="search-empty-state" style={{ padding: '1.25rem', textAlign: 'center' }}>
                <p style={{ margin: 0, fontWeight: 700, color: '#475569', fontSize: '0.88rem' }}>
                  Không tìm thấy địa điểm khớp &quot;{inputValue}&quot;
                </p>
                <small style={{ color: '#94a3b8', display: 'block', marginTop: '0.25rem' }}>
                  Nhấn Enter hoặc nút 🔍 để dùng địa chỉ này và tự động dò quận/phường.
                </small>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
