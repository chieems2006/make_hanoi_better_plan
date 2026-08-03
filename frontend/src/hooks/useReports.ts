import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { MAP_REQUEST_CONFIG } from '@/constants/map.constants';
import { QUERY_KEYS } from '@/constants/query-keys.constants';
import { reportService } from '@/services/report.service';
import type { MapBounds, MapFilters } from '@/types/map.types';
import { useDebouncedValue } from './useDebounce';

export interface UseMapReportsInput {
  bounds: MapBounds;
  zoom: number;
  filters: MapFilters;
  enabled?: boolean;
}

function isValidBounds(bounds: MapBounds) {
  return (
    Number.isFinite(bounds.west) &&
    Number.isFinite(bounds.south) &&
    Number.isFinite(bounds.east) &&
    Number.isFinite(bounds.north) &&
    bounds.south < bounds.north &&
    bounds.west < bounds.east
  );
}

/**
 * Truy vấn payload MapBubbleDTO theo bounds/zoom/filter.
 * TanStack Query truyền AbortSignal xuống service và giữ marker cũ trong lúc tải response mới.
 */
export function useMapReports({ bounds, zoom, filters, enabled = true }: UseMapReportsInput) {
  const debouncedRequest = useDebouncedValue(
    {
      bounds: { ...bounds },
      zoom,
      filters: { ...filters },
    },
    MAP_REQUEST_CONFIG.debounceMs,
  );

  const query = useQuery({
    queryKey: QUERY_KEYS.reports.map(debouncedRequest),
    queryFn: ({ signal }) =>
      reportService.getMapReports(
        debouncedRequest.bounds,
        debouncedRequest.zoom,
        debouncedRequest.filters,
        signal,
      ),
    enabled: enabled && isValidBounds(debouncedRequest.bounds),
    placeholderData: keepPreviousData,
    retry: 1,
    refetchOnWindowFocus: false,
  });

  return {
    ...query,
    reports: query.data ?? [],
    isRefreshing: query.isFetching && !query.isPending,
  };
}

/** Giữ chữ ký cũ để component đang dùng useReports không phải sửa toàn bộ. */
export function useReports(bounds: MapBounds, zoom: number, filters: MapFilters) {
  return useMapReports({ bounds, zoom, filters });
}
