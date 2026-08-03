import { API_ENDPOINTS } from '@/constants/api.constants';
import type { ApiResponse } from '@/types/api.types';
import type { WardSummary } from '@/types/report.types';
import { api } from './api';
import { unwrapApiData } from './api-helpers';

export interface ResolveWardInput {
  longitude: number;
  latitude: number;
}

export interface ResolvedWard extends WardSummary {
  formattedAddress?: string;
  isSupported: boolean;
}

export const wardService = {
  async getActive(signal?: AbortSignal): Promise<WardSummary[]> {
    const response = await api.get<ApiResponse<WardSummary[]>>(API_ENDPOINTS.wards, {
      params: { active: true },
      signal,
    });
    return unwrapApiData(response);
  },

  async resolveByPoint(input: ResolveWardInput, signal?: AbortSignal): Promise<ResolvedWard> {
    const response = await api.get<ApiResponse<ResolvedWard>>(`${API_ENDPOINTS.wards}/resolve`, {
      params: input,
      signal,
    });
    return unwrapApiData(response);
  },
};
