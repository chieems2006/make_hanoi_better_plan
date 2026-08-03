import { useMemo, useState } from 'react';
import L, { type DragEndEvent, type LeafletMouseEvent } from 'leaflet';
import { MapContainer, Marker, TileLayer, useMapEvents } from 'react-leaflet';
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

    return (
        <section className="location-leaflet-shell" aria-label="Chọn vị trí phản ánh">
            <MapContainer center={[position.latitude, position.longitude]} zoom={16} className="location-leaflet-map">
                <TileLayer
                    attribution="&copy; OpenStreetMap contributors"
                    url={import.meta.env.VITE_MAP_TILE_URL || 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'}
                />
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
                <strong>Chạm bản đồ hoặc kéo ghim để chọn vị trí</strong>
                <span>{position.latitude.toFixed(6)}, {position.longitude.toFixed(6)} · nguồn {position.source}</span>
                <button type="button" className="button button--secondary button--small" onClick={locate}>Dùng GPS</button>
            </div>
        </section>
    );
}
