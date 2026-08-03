import { useCallback, useState } from 'react';
import { HANOI_DEFAULT_VIEW } from '@/constants/map.constants';
import type { MapBounds } from '@/types/map.types';

export interface MapCenter {
  lat: number;
  lng: number;
}

function isFiniteBounds(bounds: MapBounds) {
  return (
    Number.isFinite(bounds.west) &&
    Number.isFinite(bounds.south) &&
    Number.isFinite(bounds.east) &&
    Number.isFinite(bounds.north) &&
    bounds.south < bounds.north &&
    bounds.west < bounds.east
  );
}

export function useMapBounds(initialBounds: MapBounds, initialZoom = HANOI_DEFAULT_VIEW.zoom) {
  const [bounds, setBoundsState] = useState(initialBounds);
  const [zoom, setZoom] = useState<number>(initialZoom);
  const [center, setCenter] = useState<MapCenter>(HANOI_DEFAULT_VIEW.center);

  const setBounds = useCallback((nextBounds: MapBounds) => {
    if (isFiniteBounds(nextBounds)) setBoundsState(nextBounds);
  }, []);

  const updateViewport = useCallback(
    (next: { bounds: MapBounds; zoom: number; center: MapCenter }) => {
      if (isFiniteBounds(next.bounds)) setBoundsState(next.bounds);
      if (Number.isFinite(next.zoom)) setZoom(next.zoom);
      if (Number.isFinite(next.center.lat) && Number.isFinite(next.center.lng)) {
        setCenter(next.center);
      }
    },
    [],
  );

  return { bounds, zoom, center, setBounds, setZoom, setCenter, updateViewport };
}
