import { useQuery } from '@tanstack/react-query';
import { reportService } from '@/services/report.service';
import type { MapBounds, MapFilters } from '@/types/map.types';

export function useReports(bounds: MapBounds, zoom: number, filters: MapFilters) {
  return useQuery({
    queryKey: ['map-reports', bounds, zoom, filters],
    queryFn: ({ signal }) => reportService.getMapReports(bounds, zoom, filters, signal),
    placeholderData: (previous) => previous,
  });
}
