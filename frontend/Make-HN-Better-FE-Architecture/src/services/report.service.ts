import { api } from './api';
import type { ApiResponse } from '@/types/api.types';
import type { MapBounds, MapFilters } from '@/types/map.types';
import type { MapBubbleDTO } from '@/types/report.types';

export const reportService = {
  async getMapReports(bounds: MapBounds, zoom: number, filters: MapFilters, signal?: AbortSignal) {
    const response = await api.get<ApiResponse<MapBubbleDTO[]>>('/reports/map', {
      params: { ...bounds, zoom, ...filters },
      signal,
    });
    return response.data.data;
  },
};
