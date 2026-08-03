import type { GeoJSONPoint, LatLng, MapBounds } from '@/types/map.types';

const EARTH_RADIUS_METERS = 6_371_000;

export function toGeoJsonPoint(latitude: number, longitude: number): GeoJSONPoint {
  assertValidCoordinates(latitude, longitude);
  return { type: 'Point', coordinates: [longitude, latitude] };
}

export function fromGeoJsonPoint(point: GeoJSONPoint): LatLng {
  const [lng, lat] = point.coordinates;
  assertValidCoordinates(lat, lng);
  return { lat, lng };
}

export function isValidCoordinates(latitude: number, longitude: number): boolean {
  return (
    Number.isFinite(latitude)
    && Number.isFinite(longitude)
    && latitude >= -90
    && latitude <= 90
    && longitude >= -180
    && longitude <= 180
  );
}

export function assertValidCoordinates(latitude: number, longitude: number): void {
  if (!isValidCoordinates(latitude, longitude)) {
    throw new Error('Tọa độ không hợp lệ.');
  }
}

export function isValidBounds(bounds: MapBounds): boolean {
  return (
    isValidCoordinates(bounds.south, bounds.west)
    && isValidCoordinates(bounds.north, bounds.east)
    && bounds.south < bounds.north
    && bounds.west < bounds.east
  );
}

export function distanceMeters(a: LatLng, b: LatLng): number {
  const toRadians = (degrees: number) => (degrees * Math.PI) / 180;
  const latitudeDelta = toRadians(b.lat - a.lat);
  const longitudeDelta = toRadians(b.lng - a.lng);
  const latitude1 = toRadians(a.lat);
  const latitude2 = toRadians(b.lat);

  const haversine = Math.sin(latitudeDelta / 2) ** 2
    + Math.cos(latitude1) * Math.cos(latitude2) * Math.sin(longitudeDelta / 2) ** 2;

  return 2 * EARTH_RADIUS_METERS * Math.asin(Math.sqrt(haversine));
}
