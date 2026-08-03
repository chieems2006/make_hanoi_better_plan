import { API_ENDPOINTS } from '@/constants/api.constants';
import type { ApiResponse } from '@/types/api.types';
import type { DashboardFilters, DashboardKpi, DashboardResponse } from '@/types/dashboard.types';
import { compactQueryParams } from '@/utils/query';
import { api } from './api';
import { unwrapApiData } from './api-helpers';

export const dashboardService = {
  async get(filters: DashboardFilters = {}, signal?: AbortSignal): Promise<DashboardResponse> {
    const response = await api.get<ApiResponse<DashboardResponse>>(API_ENDPOINTS.admin.dashboard, {
      params: compactQueryParams(filters),
      signal,
    });
    return unwrapApiData(response);
  },

  /** Giữ API cũ cho page/component đã viết trước. */
  async getKpi(filters: DashboardFilters = {}, signal?: AbortSignal): Promise<DashboardKpi> {
    return (await dashboardService.get(filters, signal)).kpi;
  },
};
