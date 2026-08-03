import type { ReportPriority, ReportStatus } from './report.types';

export interface LatLng {
  lat: number;
  lng: number;
}

export interface MapBounds {
  west: number;
  south: number;
  east: number;
  north: number;
}

export interface GeoJSONPoint {
  type: 'Point';
  /** GeoJSON luôn theo thứ tự [longitude, latitude]. */
  coordinates: [longitude: number, latitude: number];
}

export type LocationSource = 'gps' | 'pin' | 'address';

export interface LocationMeta {
  source: LocationSource;
  accuracyMeters?: number;
  formattedAddress?: string;
  wardName?: string;
  capturedAt: string;
}

export interface MapFilters {
  categoryId?: string | null;
  status?: ReportStatus | null;
  wardId?: string | null;
  priority?: ReportPriority | null;
  query?: string;
}

export interface MapViewState {
  center: LatLng;
  zoom: number;
  bounds?: MapBounds;
}

export interface GeolocationResult extends LatLng {
  accuracyMeters: number;
  capturedAt: string;
  source: 'gps';
}

export type MapDisplayMode = 'map' | 'list';
export type AdminMapColorMode = 'category' | 'priority' | 'status';
