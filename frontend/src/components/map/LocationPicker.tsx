import { useMemo, useState, useEffect } from 'react';
import L, { type DragEndEvent, type LeafletMouseEvent } from 'leaflet';
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

interface LocationValue {
    latitude: number;
    longitude: number;
    source: 'gps' | 'pin';
}

interface LocationPickerProps {
    value?: LocationValue;
    onChange?: (value: LocationValue) => void;
}

function ClickHandler({ onPick }: { onPick: (latitude: number, longitude: number) => void }): null {
    useMapEvents({
        click: (event: LeafletMouseEvent) => onPick(event.latlng.lat, event.latlng.lng),
    });
    return null;
}

function MapViewController({ center }: { center: [number, number] }): null {
    const map = useMap();
    useEffect(() => {
        map.flyTo(center, Math.max(map.getZoom(), 15), { duration: 0.45 });
    }, [center, map]);
    return null;
}

export function LocationPicker({
    value = { latitude: 21.0278, longitude: 105.8342, source: 'pin' },
    onChange,
}: LocationPickerProps) {
    const [position, setPosition] = useState(value);
    const pinIcon = useMemo(
        () => L.divIcon({
            className: 'leaflet-location-pin',
            html: '<span aria-hidden="true"></span>',
            iconSize: [48, 48],
            iconAnchor: [24, 44],
        }),
        [],
    );

    const updatePosition = (latitude: number, longitude: number, source: LocationValue['source'] = 'pin'): void => {
        const next = { latitude, longitude, source };
        setPosition(next);
        onChange?.(next);
    };

    const locate = (): void => {
        navigator.geolocation?.getCurrentPosition((result) => {
            updatePosition(result.coords.latitude, result.coords.longitude, 'gps');
        });
    };

    const resetToHanoi = (): void => {
        updatePosition(21.0278, 105.8342, 'pin');
    };

    return (
        <section className="location-leaflet-shell" aria-label="Chọn vị trí phản ánh">
            <div style={{ background: '#1e3a2b', color: '#ffffff', padding: '0.5rem 0.85rem', borderRadius: '0.5rem 0.5rem 0 0', fontSize: '0.82rem', fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span>📍 Vị trí bản đồ: Thành phố Hà Nội</span>
                <button
                    type="button"
                    onClick={resetToHanoi}
                    style={{ background: '#89b449', color: '#1e3a2b', border: 'none', padding: '0.2rem 0.5rem', borderRadius: '0.3rem', fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer' }}
                >
                    🏛️ Về Hà Nội
                </button>
            </div>
            <MapContainer center={[position.latitude, position.longitude]} zoom={16} className="location-leaflet-map">
                <TileLayer
                    attribution="&copy; OpenStreetMap contributors"
                    url={import.meta.env.VITE_MAP_TILE_URL || 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'}
                />
                <MapViewController center={[position.latitude, position.longitude]} />
                <ClickHandler onPick={(latitude, longitude) => updatePosition(latitude, longitude)} />
                <Marker
                    draggable
                    position={[position.latitude, position.longitude]}
                    icon={pinIcon}
                    eventHandlers={{
                        dragend: (event: DragEndEvent) => {
                            const marker = event.target as L.Marker;
                            const point = marker.getLatLng();
                            updatePosition(point.lat, point.lng);
                        },
                    }}
                />
            </MapContainer>
            <div className="location-map-help">
                <strong>Chạm bản đồ hoặc kéo ghim để chọn vị trí tại Hà Nội</strong>
                <span>{position.latitude.toFixed(5)}, {position.longitude.toFixed(5)} · nguồn {position.source}</span>
                <button type="button" className="button button--secondary button--small" onClick={locate}>Dùng GPS</button>
            </div>
        </section>
    );
}
