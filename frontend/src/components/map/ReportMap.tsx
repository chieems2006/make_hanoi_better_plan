import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import L, { type LeafletEvent, type Map as LeafletMap, type Marker as LeafletMarker } from 'leaflet';
import { Circle, MapContainer, Marker, Popup, TileLayer, Tooltip, useMap, useMapEvents } from 'react-leaflet';
import type { StoryReport } from '@/types/report.types';
import type { SearchedLocationTarget } from './MapSearch';
import { createReportBubbleIcon } from './ReportBubble';
import { createReportClusterIcon, type ReportClusterData } from './ReportCluster';
import 'leaflet/dist/leaflet.css';

export const HANOI_CENTER: [number, number] = [21.0278, 105.8342];

export interface ViewportSnapshot {
  west: number;
  south: number;
  east: number;
  north: number;
  centerLat: number;
  centerLng: number;
  zoom: number;
}

export interface UserLocation {
  latitude: number;
  longitude: number;
  accuracy: number;
}

interface ReportMapProps {
  reports: StoryReport[];
  selectedReport: StoryReport | null;
  userLocation: UserLocation | null;
  searchedLocation?: SearchedLocationTarget | null;
  onOpenReport: (reportId: string, trigger: HTMLElement | null) => void;
  onMapReady: (map: LeafletMap) => void;
  onViewportChange: (viewport: ViewportSnapshot) => void;
  onTileError: () => void;
  initialCenter?: [number, number];
  initialZoom?: number;
}

function snapshotBounds(map: LeafletMap): ViewportSnapshot {
  const bounds = map.getBounds();
  const center = map.getCenter();
  return {
    west: Number(bounds.getWest().toFixed(5)),
    south: Number(bounds.getSouth().toFixed(5)),
    east: Number(bounds.getEast().toFixed(5)),
    north: Number(bounds.getNorth().toFixed(5)),
    centerLat: Number(center.lat.toFixed(5)),
    centerLng: Number(center.lng.toFixed(5)),
    zoom: map.getZoom(),
  };
}

function MapRuntimeBridge({
  onMapReady,
  onViewportChange,
  onZoomChange,
}: {
  onMapReady: (map: LeafletMap) => void;
  onViewportChange: (viewport: ViewportSnapshot) => void;
  onZoomChange: (zoom: number) => void;
}): null {
  const timerRef = useRef<number | null>(null);
  const map = useMap();

  const onMapReadyRef = useRef(onMapReady);
  const onViewportChangeRef = useRef(onViewportChange);
  const onZoomChangeRef = useRef(onZoomChange);

  useEffect(() => {
    onMapReadyRef.current = onMapReady;
    onViewportChangeRef.current = onViewportChange;
    onZoomChangeRef.current = onZoomChange;
  });

  const scheduleViewportUpdate = useCallback((): void => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      onZoomChangeRef.current(map.getZoom());
      onViewportChangeRef.current(snapshotBounds(map));
    }, 320);
  }, [map]);

  useMapEvents({ moveend: scheduleViewportUpdate, zoomend: scheduleViewportUpdate });

  useEffect(() => {
    onMapReadyRef.current(map);
    onZoomChangeRef.current(map.getZoom());
    onViewportChangeRef.current(snapshotBounds(map));
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, [map]);

  return null;
}

function MapInitializerController({
  center,
  zoom,
  hasSelectedReport,
}: {
  center: [number, number];
  zoom: number;
  hasSelectedReport: boolean;
}): null {
  const map = useMap();
  const initializedRef = useRef(false);

  useEffect(() => {
    if (!initializedRef.current && !hasSelectedReport) {
      initializedRef.current = true;
      map.setView(center, zoom, { animate: false });
    }
  }, [center, hasSelectedReport, map, zoom]);

  return null;
}

function SelectedReportController({ report }: { report: StoryReport | null }): null {
  const map = useMap();

  useEffect(() => {
    if (!report) return;
    const nextZoom = Math.max(map.getZoom(), 15);
    map.flyTo([report.publicLocation.lat, report.publicLocation.lng], nextZoom, { duration: 0.55 });
    const timer = window.setTimeout(() => {
      map.panBy([0, window.innerWidth < 768 ? 130 : 90], { animate: true, duration: 0.3 });
    }, 420);
    return () => window.clearTimeout(timer);
  }, [map, report?.id]);

  return null;
}

function UserLocationLayer({ location }: { location: UserLocation | null }) {
  const icon = useMemo(
    () =>
      L.divIcon({
        className: 'leaflet-user-location-icon',
        html: '<span aria-hidden="true"></span>',
        iconSize: [24, 24],
        iconAnchor: [12, 12],
      }),
    [],
  );

  if (!location) return null;

  return (
    <>
      <Circle
        center={[location.latitude, location.longitude]}
        radius={Math.max(8, location.accuracy)}
        pathOptions={{ color: '#245CBA', fillColor: '#6EA8FE', fillOpacity: 0.16, weight: 2 }}
      />
      <Marker position={[location.latitude, location.longitude]} icon={icon} interactive={false} />
    </>
  );
}

function SearchedLocationLayer({ location }: { location: SearchedLocationTarget | null | undefined }) {
  const icon = useMemo(
    () =>
      L.divIcon({
        className: 'searched-location-pin',
        html: `
          <div class="searched-pin-wrapper">
            <div class="searched-pin-ripple"></div>
            <div class="searched-pin-marker">📍</div>
          </div>
        `,
        iconSize: [36, 36],
        iconAnchor: [18, 32],
      }),
    [],
  );

  if (!location) return null;

  return (
    <>
      <Circle
        center={[location.lat, location.lng]}
        radius={160}
        pathOptions={{ color: '#059669', fillColor: '#34d399', fillOpacity: 0.18, weight: 2 }}
      />
      <Marker position={[location.lat, location.lng]} icon={icon}>
        <Popup className="searched-location-popup">
          <div style={{ textAlign: 'center', padding: '0.2rem' }}>
            <strong style={{ fontSize: '0.9rem', color: '#1e3a2b', display: 'block' }}>
              📍 {location.name}
            </strong>
            {location.address && (
              <span style={{ fontSize: '0.78rem', color: '#64748b', display: 'block', marginTop: '0.2rem' }}>
                {location.address}
              </span>
            )}
          </div>
        </Popup>
        <Tooltip direction="top" opacity={0.96} permanent={false}>
          <strong>📍 {location.name}</strong>
        </Tooltip>
      </Marker>
    </>
  );
}

function buildClusters(reports: StoryReport[], zoom: number): Array<StoryReport | ReportClusterData> {
  if (zoom >= 15) return reports;
  const cellSize = zoom <= 10 ? 0.12 : zoom === 11 ? 0.075 : zoom === 12 ? 0.045 : zoom === 13 ? 0.025 : 0.013;
  const groups = new Map<string, StoryReport[]>();

  reports.forEach((report) => {
    const row = Math.floor(report.publicLocation.lat / cellSize);
    const column = Math.floor(report.publicLocation.lng / cellSize);
    const key = `${row}:${column}`;
    groups.set(key, [...(groups.get(key) ?? []), report]);
  });

  return Array.from(groups.entries()).map(([key, items]) => {
    if (items.length === 1) return items[0];
    return {
      id: `cluster-${key}`,
      latitude: items.reduce((sum, item) => sum + item.publicLocation.lat, 0) / items.length,
      longitude: items.reduce((sum, item) => sum + item.publicLocation.lng, 0) / items.length,
      reportIds: items.map((item) => item.id),
      colors: items.map((item) => item.category.color),
    } satisfies ReportClusterData;
  });
}

function ClusterMarker({ cluster, reports }: { cluster: ReportClusterData; reports: StoryReport[] }) {
  const map = useMap();
  const children = reports.filter((report) => cluster.reportIds.includes(report.id));

  const handleClick = (): void => {
    const bounds = L.latLngBounds(children.map((report) => [report.publicLocation.lat, report.publicLocation.lng]));
    if (bounds.isValid() && !bounds.getNorthEast().equals(bounds.getSouthWest())) {
      map.fitBounds(bounds, { padding: [90, 90], maxZoom: 16, animate: true });
    } else {
      map.setView([cluster.latitude, cluster.longitude], Math.min(18, map.getZoom() + 2), { animate: true });
    }
  };

  return (
    <Marker
      position={[cluster.latitude, cluster.longitude]}
      icon={createReportClusterIcon(cluster)}
      keyboard
      title={`${cluster.reportIds.length} phản ánh trong cụm`}
      eventHandlers={{ click: handleClick }}
    >
      <Tooltip direction="top" opacity={0.96} className="report-map-tooltip">
        <strong>{cluster.reportIds.length} phản ánh</strong>
        <span>Chọn để phóng to và tách cụm</span>
      </Tooltip>
    </Marker>
  );
}

export function ReportMap({
  reports,
  selectedReport,
  userLocation,
  searchedLocation,
  onOpenReport,
  onMapReady,
  onViewportChange,
  onTileError,
  initialCenter = HANOI_CENTER,
  initialZoom = 13,
}: ReportMapProps) {
  const [zoom, setZoom] = useState(initialZoom);
  const mapItems = useMemo(() => buildClusters(reports, zoom), [reports, zoom]);
  const tileUrl = import.meta.env.VITE_MAP_TILE_URL || 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
  const attribution = import.meta.env.VITE_MAP_ATTRIBUTION || '&copy; OpenStreetMap contributors';

  return (
    <MapContainer
      center={initialCenter}
      zoom={initialZoom}
      minZoom={10}
      maxZoom={19}
      zoomControl={false}
      scrollWheelZoom
      keyboard
      className="leaflet-story-map"
    >
      <TileLayer url={tileUrl} attribution={attribution} maxZoom={19} eventHandlers={{ tileerror: onTileError }} />
      <MapInitializerController center={initialCenter} zoom={initialZoom} hasSelectedReport={Boolean(selectedReport)} />
      <MapRuntimeBridge onMapReady={onMapReady} onViewportChange={onViewportChange} onZoomChange={setZoom} />
      <SelectedReportController report={selectedReport} />
      <UserLocationLayer location={userLocation} />
      <SearchedLocationLayer location={searchedLocation} />

      {mapItems.map((item) => {
        if ('reportIds' in item) return <ClusterMarker key={item.id} cluster={item} reports={reports} />;
        const report = item;
        return (
          <Marker
            key={report.id}
            position={[report.publicLocation.lat, report.publicLocation.lng]}
            icon={createReportBubbleIcon(report, selectedReport?.id === report.id)}
            keyboard
            title={`${report.title} — ${report.interestCount} người đồng quan điểm`}
            eventHandlers={{
              click: (event: LeafletEvent) => {
                const marker = event.target as LeafletMarker;
                onOpenReport(report.id, marker.getElement() ?? null);
              },
            }}
          >
            <Tooltip direction="top" opacity={0.96} className="report-map-tooltip">
              <strong>{report.title}</strong>
              <span>{report.category.name} · {report.ward}</span>
              <small>{report.interestCount} người đồng quan điểm</small>
            </Tooltip>
          </Marker>
        );
      })}
    </MapContainer>
  );
}
