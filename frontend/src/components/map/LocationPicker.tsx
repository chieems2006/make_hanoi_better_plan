import { useMemo, useState, useEffect, useRef } from 'react';
import L, { type DragEndEvent, type LeafletMouseEvent } from 'leaflet';
import { MapContainer, Marker, TileLayer, useMap } from 'react-leaflet';
import { HANOI_PLACES, type HanoiPlace } from '@/constants/hanoi-places';
import {
  matchesVietnameseQuery,
  parseHanoiAddressComponents,
  reverseGeocodeHanoiLocation,
} from '@/utils/vietnamese-search';
import 'leaflet/dist/leaflet.css';

export interface LocationValue {
  latitude: number;
  longitude: number;
  source: 'gps' | 'pin';
  address?: string;
  wardName?: string;
  district?: string;
}

interface LocationPickerProps {
  value?: LocationValue;
  onChange?: (value: LocationValue) => void;
}

// Popular key locations in Hanoi for fast jumping & accurate pinning
export const HANOI_DISTRICT_PRESETS = [
  { name: 'Hoàn Kiếm', ward: 'Tràng Tiền', lat: 21.0253, lng: 105.8553, address: 'Phố Tràng Tiền, Hoàn Kiếm, Hà Nội' },
  { name: 'Ba Đình', ward: 'Điện Biên', lat: 21.0335, lng: 105.8342, address: 'Phố Điện Biên Phủ, Ba Đình, Hà Nội' },
  { name: 'Đống Đa', ward: 'Cát Linh', lat: 21.0285, lng: 105.8270, address: 'Phố Giảng Võ, Đống Đa, Hà Nội' },
  { name: 'Cầu Giấy', ward: 'Dịch Vọng', lat: 21.0360, lng: 105.7940, address: 'Đường Cầu Giấy, Cầu Giấy, Hà Nội' },
  { name: 'Hai Bà Trưng', ward: 'Bách Khoa', lat: 21.0082, lng: 105.8458, address: 'Đại Cồ Việt, Hai Bà Trưng, Hà Nội' },
  { name: 'Thanh Xuân', ward: 'Thanh Xuân Bắc', lat: 20.9985, lng: 105.8155, address: 'Đường Nguyễn Trãi, Thanh Xuân, Hà Nội' },
  { name: 'Tây Hồ', ward: 'Quảng An', lat: 21.0600, lng: 105.8250, address: 'Đường Xuân Diệu, Tây Hồ, Hà Nội' },
  { name: 'Hà Đông', ward: 'Quang Trung', lat: 20.9698, lng: 105.7765, address: 'Đường Quang Trung, Hà Đông, Hà Nội' },
  { name: 'Nam Từ Liêm', ward: 'Mỹ Đình 1', lat: 21.0200, lng: 105.7700, address: 'Đường Lê Đức Thọ, Nam Từ Liêm, Hà Nội' },
  { name: 'Bắc Từ Liêm', ward: 'Xuân Đỉnh', lat: 21.0620, lng: 105.7985, address: 'KĐT Ngoại Giao Đoàn, Bắc Từ Liêm, Hà Nội' },
  { name: 'Hoàng Mai', ward: 'Hoàng Liệt', lat: 20.9700, lng: 105.8400, address: 'Đường Giải Phóng, Hoàng Mai, Hà Nội' },
  { name: 'Long Biên', ward: 'Bồ Đề', lat: 21.0380, lng: 105.8750, address: 'Đường Nguyễn Văn Cừ, Long Biên, Hà Nội' },
];

// Inner helper to handle map instance and click events smoothly without re-render loops
function MapInnerHelper({
  onMapClick,
  onMapReady,
}: {
  onMapClick: (lat: number, lng: number) => void;
  onMapReady: (map: L.Map) => void;
}) {
  const map = useMap();

  useEffect(() => {
    onMapReady(map);
  }, [map, onMapReady]);

  useEffect(() => {
    const handleClick = (e: LeafletMouseEvent) => {
      onMapClick(e.latlng.lat, e.latlng.lng);
    };
    map.on('click', handleClick);
    return () => {
      map.off('click', handleClick);
    };
  }, [map, onMapClick]);

  return null;
}

export function LocationPicker({
  value = { latitude: 21.0278, longitude: 105.8342, source: 'pin' },
  onChange,
}: LocationPickerProps) {
  const [position, setPosition] = useState<LocationValue>(value);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLocating, setIsLocating] = useState(false);
  const [pinSuccessToast, setPinSuccessToast] = useState<string | null>(null);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [onlineResults, setOnlineResults] = useState<Array<{ displayName: string; lat: number; lng: number }>>([]);
  const searchWrapperRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);

  useEffect(() => {
    if (value.latitude !== position.latitude || value.longitude !== position.longitude) {
      setPosition(value);
      if (mapRef.current) {
        mapRef.current.flyTo([value.latitude, value.longitude], 16, { duration: 0.5 });
      }
    }
  }, [value]);

  // Click outside to close search popover
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchWrapperRef.current && !searchWrapperRef.current.contains(e.target as Node)) {
        setIsSearchOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Filter local places
  const matchingPlaces = useMemo(() => {
    const q = searchQuery.trim();
    if (!q) return HANOI_PLACES.slice(0, 5);
    return HANOI_PLACES.filter((p) => {
      return (
        matchesVietnameseQuery(p.name, q) ||
        matchesVietnameseQuery(p.district, q) ||
        (p.ward && matchesVietnameseQuery(p.ward, q)) ||
        p.keywords.some((kw) => matchesVietnameseQuery(kw, q))
      );
    }).slice(0, 6);
  }, [searchQuery]);

  // Debounced online search
  useEffect(() => {
    const q = searchQuery.trim();
    if (q.length < 3) {
      setOnlineResults([]);
      return;
    }
    const timer = window.setTimeout(async () => {
      try {
        const sq = q.toLowerCase().includes('hà nội') ? q : `${q}, Hà Nội`;
        const res = await fetch(
          `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
            sq
          )}&viewbox=105.28,21.38,106.02,20.55&bounded=1&limit=4&countrycodes=vn`,
          { headers: { 'Accept-Language': 'vi,en;q=0.9' } }
        );
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data)) {
            const hanoiItems = data
              .filter((item: { lat: string; lon: string }) => {
                const lat = parseFloat(item.lat);
                const lng = parseFloat(item.lon);
                return lat >= 20.5 && lat <= 21.5 && lng >= 105.2 && lng <= 106.2;
              })
              .map((item: { display_name: string; lat: string; lon: string }) => ({
                displayName: item.display_name,
                lat: parseFloat(item.lat),
                lng: parseFloat(item.lon),
              }));
            setOnlineResults(hanoiItems);
          }
        }
      } catch {
        // silent
      }
    }, 400);
    return () => window.clearTimeout(timer);
  }, [searchQuery]);

  // Clean, static, high-visibility pin
  const pinIcon = useMemo(
    () =>
      L.divIcon({
        className: 'leaflet-location-pin-steady',
        html: `
          <div style="position: relative; display: flex; flex-direction: column; align-items: center; cursor: grab; user-select: none;">
            <div style="
              background: #DC2626; 
              color: #FFFFFF; 
              font-weight: 800; 
              font-size: 12px; 
              padding: 4px 10px; 
              border-radius: 20px; 
              white-space: nowrap; 
              box-shadow: 0 4px 14px rgba(0,0,0,0.35);
              border: 2px solid #FFFFFF;
              display: flex;
              align-items: center;
              gap: 4px;
            ">
              <span style="font-size: 14px;">📍</span>
              <span>Điểm phản ánh</span>
            </div>
            <div style="
              width: 12px; 
              height: 12px; 
              background: #DC2626; 
              border: 2px solid #FFFFFF; 
              border-radius: 50%; 
              margin-top: -3px; 
              box-shadow: 0 2px 6px rgba(0,0,0,0.4);
            "></div>
          </div>
        `,
        iconSize: [120, 46],
        iconAnchor: [60, 44],
      }),
    []
  );

  const updateLocation = (
    latitude: number,
    longitude: number,
    source: 'gps' | 'pin' = 'pin',
    shouldPan = true,
    explicitAddress?: string,
    explicitDistrict?: string,
    explicitWard?: string
  ): void => {
    const geo = reverseGeocodeHanoiLocation(latitude, longitude);
    const wardName = explicitWard || geo.ward;
    const district = explicitDistrict || geo.district;
    const address = explicitAddress || geo.address;

    const next: LocationValue = {
      latitude,
      longitude,
      source,
      wardName,
      district,
      address,
    };
    setPosition(next);
    onChange?.(next);

    if (shouldPan && mapRef.current) {
      mapRef.current.flyTo([latitude, longitude], 16, { duration: 0.45 });
    }

    setPinSuccessToast(`📍 Đã ghim: Phường ${wardName}, Quận ${district}`);
    setTimeout(() => setPinSuccessToast(null), 3000);
  };

  const handlePinAtCenter = (): void => {
    if (!mapRef.current) return;
    const center = mapRef.current.getCenter();
    updateLocation(center.lat, center.lng, 'pin', false);
  };

  const handleLocateGPS = (): void => {
    if (!navigator.geolocation) {
      alert('Trình duyệt của bạn không hỗ trợ định vị GPS.');
      return;
    }
    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setIsLocating(false);
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;

        if (lat >= 20.5 && lat <= 21.5 && lng >= 105.2 && lng <= 106.2) {
          updateLocation(lat, lng, 'gps', true);
        } else {
          updateLocation(21.0253, 105.8553, 'pin', true);
          alert('Vị trí GPS của bạn nằm ngoài Hà Nội. Hệ thống đã định vị tại Quận Hoàn Kiếm, Hà Nội.');
        }
      },
      () => {
        setIsLocating(false);
        updateLocation(21.0278, 105.8342, 'pin', true);
      },
      { enableHighAccuracy: true, timeout: 7000 }
    );
  };

  const handleSelectPlace = (place: HanoiPlace) => {
    setIsSearchOpen(false);
    setSearchQuery(place.name);
    const fullAddress = `${place.name}, Phường ${place.ward || 'Tràng Tiền'}, Quận ${place.district}, Hà Nội`;
    updateLocation(
      place.coordinates.lat,
      place.coordinates.lng,
      'pin',
      true,
      fullAddress,
      place.district,
      place.ward
    );
  };

  const handleSelectOnline = (place: { displayName: string; lat: number; lng: number }) => {
    setIsSearchOpen(false);
    const parsed = parseHanoiAddressComponents(place.displayName);
    const cleanAddress = place.displayName.replace(/, Vietnam|, Việt Nam/gi, '').trim();
    setSearchQuery(cleanAddress.split(',')[0]);
    updateLocation(
      place.lat,
      place.lng,
      'pin',
      true,
      cleanAddress,
      parsed.district,
      parsed.ward
    );
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const query = searchQuery.trim();
    if (!query) return;

    // 1. Check local matching places first
    if (matchingPlaces.length > 0) {
      handleSelectPlace(matchingPlaces[0]);
      return;
    }

    // 2. Check online geocoded results in Hanoi
    if (onlineResults.length > 0) {
      handleSelectOnline(onlineResults[0]);
      return;
    }

    // 3. Fallback to matching district preset
    const parsed = parseHanoiAddressComponents(query);
    const preset =
      HANOI_DISTRICT_PRESETS.find((p) => matchesVietnameseQuery(p.name, parsed.district)) ||
      HANOI_DISTRICT_PRESETS[0];
    updateLocation(preset.lat, preset.lng, 'pin', true, query, parsed.district, parsed.ward);
    setIsSearchOpen(false);
  };

  return (
    <section
      className="location-picker-custom-container"
      style={{
        border: '2px solid #1E3A2B',
        borderRadius: '0.85rem',
        overflow: 'hidden',
        background: '#FFFFFF',
        boxShadow: '0 4px 16px rgba(0,0,0,0.06)',
        position: 'relative',
      }}
    >
      {/* Top Banner & Search Bar */}
      <div
        style={{
          background: '#1E3A2B',
          color: '#FFFFFF',
          padding: '0.75rem 1rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.6rem',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ fontSize: '1.25rem' }}>📍</span>
            <div>
              <strong style={{ fontSize: '0.92rem', display: 'block', color: '#FFFFFF' }}>
                Bản đồ định vị & Ghim địa điểm phản ánh
              </strong>
              <small style={{ color: '#A7F3D0', fontSize: '0.75rem' }}>
                Tìm kiếm đường phố hoặc bấm trực tiếp trên bản đồ để tự động điền Quận & Phường
              </small>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.4rem' }}>
            <button
              type="button"
              onClick={handleLocateGPS}
              disabled={isLocating}
              style={{
                background: '#89B449',
                color: '#1E3A2B',
                border: 'none',
                padding: '0.38rem 0.8rem',
                borderRadius: '0.4rem',
                fontSize: '0.8rem',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.3rem',
                boxShadow: '0 2px 6px rgba(0,0,0,0.15)',
              }}
            >
              <span>{isLocating ? '⏳' : '🎯'}</span>
              <span>{isLocating ? 'Đang dò GPS…' : 'Định vị GPS'}</span>
            </button>

            <button
              type="button"
              onClick={handlePinAtCenter}
              style={{
                background: '#DC2626',
                color: '#FFFFFF',
                border: 'none',
                padding: '0.38rem 0.9rem',
                borderRadius: '0.4rem',
                fontSize: '0.82rem',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.35rem',
                boxShadow: '0 2px 8px rgba(220, 38, 38, 0.4)',
              }}
            >
              <span>📌</span>
              <span>Ghim vị trí tâm bản đồ</span>
            </button>
          </div>
        </div>

        {/* Smart Search Bar with Dropdown Popover */}
        <div ref={searchWrapperRef} style={{ position: 'relative', width: '100%' }}>
          <form
            onSubmit={handleSearchSubmit}
            style={{
              display: 'flex',
              alignItems: 'center',
              background: '#FFFFFF',
              borderRadius: '0.5rem',
              padding: '0.35rem 0.65rem 0.35rem 0.75rem',
              gap: '0.5rem',
              boxShadow: '0 2px 8px rgba(0,0,0,0.18)',
              border: '1.5px solid #89B449',
            }}
          >
            <span style={{ fontSize: '1rem', color: '#1E3A2B', userSelect: 'none' }}>🔍</span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setIsSearchOpen(true);
              }}
              onFocus={() => setIsSearchOpen(true)}
              placeholder="🔍 Tìm kiếm tên đường phố, địa danh Hà Nội (vd: Tràng Tiền, Cầu Giấy, Nguyễn Trãi...)..."
              style={{
                flex: 1,
                border: 'none',
                outline: 'none',
                fontSize: '0.85rem',
                color: '#0F172A',
                padding: '0.2rem 0',
                background: 'transparent',
              }}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setOnlineResults([]);
                }}
                title="Xóa tìm kiếm"
                style={{
                  background: '#F1F5F9',
                  border: 'none',
                  borderRadius: '50%',
                  width: '22px',
                  height: '22px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '0.75rem',
                  color: '#64748B',
                  cursor: 'pointer',
                }}
              >
                ✕
              </button>
            )}
          </form>

          {/* Autocomplete Dropdown */}
          {isSearchOpen && (
            <div
              style={{
                position: 'absolute',
                top: 'calc(100% + 4px)',
                left: 0,
                right: 0,
                background: '#FFFFFF',
                borderRadius: '0.5rem',
                boxShadow: '0 8px 24px rgba(0,0,0,0.2)',
                border: '1px solid #E2E8F0',
                zIndex: 1100,
                maxHeight: '260px',
                overflowY: 'auto',
              }}
            >
              <div style={{ padding: '0.4rem 0.75rem', background: '#F8FAFC', borderBottom: '1px solid #E2E8F0', fontSize: '0.72rem', color: '#64748B', fontWeight: 700 }}>
                Gợi ý địa điểm Hà Nội:
              </div>
              {matchingPlaces.map((place) => (
                <div
                  key={place.id}
                  onClick={() => handleSelectPlace(place)}
                  style={{
                    padding: '0.45rem 0.75rem',
                    borderBottom: '1px solid #F1F5F9',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '0.5rem',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#F0FDF4')}
                  onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <span style={{ fontSize: '0.9rem' }}>🏛️</span>
                    <div>
                      <strong style={{ fontSize: '0.8rem', color: '#0F172A', display: 'block' }}>{place.name}</strong>
                      <span style={{ fontSize: '0.7rem', color: '#64748B' }}>
                        Quận {place.district} {place.ward ? `· Phường ${place.ward}` : ''}
                      </span>
                    </div>
                  </div>
                  <span style={{ fontSize: '0.72rem', color: '#059669', fontWeight: 700 }}>Ghim ↵</span>
                </div>
              ))}

              {onlineResults.map((place, idx) => (
                <div
                  key={idx}
                  onClick={() => handleSelectOnline(place)}
                  style={{
                    padding: '0.45rem 0.75rem',
                    borderBottom: '1px solid #F1F5F9',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '0.5rem',
                    background: '#FAFAFA',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#EFF6FF')}
                  onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#FAFAFA')}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <span style={{ fontSize: '0.9rem' }}>🌐</span>
                    <strong style={{ fontSize: '0.78rem', color: '#0F172A' }}>{place.displayName.split(',')[0]}</strong>
                  </div>
                  <span style={{ fontSize: '0.72rem', color: '#0284C7', fontWeight: 700 }}>Ghim ↵</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Leaflet Map Stage */}
      <div style={{ position: 'relative', width: '100%', height: '360px' }}>
        <MapContainer
          center={[position.latitude, position.longitude]}
          zoom={16}
          style={{ width: '100%', height: '100%' }}
        >
          <TileLayer
            attribution="&copy; OpenStreetMap contributors"
            url={import.meta.env.VITE_MAP_TILE_URL || 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'}
          />
          <MapInnerHelper
            onMapClick={(lat, lng) => updateLocation(lat, lng, 'pin', false)}
            onMapReady={(mapInstance) => {
              mapRef.current = mapInstance;
            }}
          />
          <Marker
            draggable
            position={[position.latitude, position.longitude]}
            icon={pinIcon}
            eventHandlers={{
              dragend: (event: DragEndEvent) => {
                const marker = event.target as L.Marker;
                const point = marker.getLatLng();
                updateLocation(point.lat, point.lng, 'pin', false);
              },
            }}
          />
        </MapContainer>

        {/* Steady Floating Center Crosshair Target */}
        <div
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            pointerEvents: 'none',
            zIndex: 990,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
          aria-hidden="true"
        >
          <div
            style={{
              width: '26px',
              height: '26px',
              border: '2px solid rgba(220, 38, 38, 0.85)',
              borderRadius: '50%',
              background: 'rgba(255, 255, 255, 0.25)',
              boxShadow: '0 0 8px rgba(0,0,0,0.3)',
              position: 'relative',
            }}
          >
            <div style={{ position: 'absolute', top: '50%', left: '-6px', right: '-6px', height: '2px', background: 'rgba(220, 38, 38, 0.85)', transform: 'translateY(-50%)' }} />
            <div style={{ position: 'absolute', left: '50%', top: '-6px', bottom: '-6px', width: '2px', background: 'rgba(220, 38, 38, 0.85)', transform: 'translateX(-50%)' }} />
          </div>
        </div>

        {/* Instant Pin Toast Feedback */}
        {pinSuccessToast && (
          <div
            style={{
              position: 'absolute',
              top: '12px',
              left: '50%',
              transform: 'translateX(-50%)',
              zIndex: 1000,
              background: '#1E3A2B',
              color: '#ECFDF5',
              padding: '0.45rem 1rem',
              borderRadius: '2rem',
              fontSize: '0.8rem',
              fontWeight: 700,
              boxShadow: '0 4px 12px rgba(0,0,0,0.25)',
              border: '1px solid #89B449',
              whiteSpace: 'nowrap',
            }}
          >
            {pinSuccessToast}
          </div>
        )}
      </div>

      {/* Bottom Information Card */}
      <div
        style={{
          background: '#F8FAF9',
          borderTop: '1px solid #E0E8E4',
          padding: '0.85rem 1rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '0.75rem',
        }}
      >
        <div style={{ flex: '1 1 250px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.2rem' }}>
            <span style={{ fontSize: '0.9rem' }}>🎯</span>
            <strong style={{ color: '#1E3A2B', fontSize: '0.88rem' }}>
              Vị trí đã ghim: {position.latitude.toFixed(5)}, {position.longitude.toFixed(5)}
            </strong>
            <span
              style={{
                background: position.source === 'gps' ? '#DCFCE7' : '#E0F2FE',
                color: position.source === 'gps' ? '#166534' : '#0369A1',
                fontSize: '0.7rem',
                fontWeight: 700,
                padding: '0.1rem 0.45rem',
                borderRadius: '0.3rem',
              }}
            >
              {position.source === 'gps' ? 'GPS Độ chính xác cao' : 'Ghim bản đồ'}
            </span>
          </div>
          <p style={{ margin: 0, fontSize: '0.8rem', color: '#4B5563' }}>
            {position.address || reverseGeocodeHanoiLocation(position.latitude, position.longitude).address}
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button
            type="button"
            onClick={() => handleSelectPlace(HANOI_PLACES[0])}
            style={{
              background: '#FFFFFF',
              border: '1px solid #C2D6CC',
              borderRadius: '0.4rem',
              padding: '0.35rem 0.75rem',
              fontSize: '0.75rem',
              fontWeight: 600,
              color: '#1E3A2B',
              cursor: 'pointer',
            }}
          >
            🏛️ Về Trung tâm Hoàn Kiếm
          </button>
        </div>
      </div>
    </section>
  );
}

