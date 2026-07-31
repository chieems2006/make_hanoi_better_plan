import { api } from './api';
import type { ApiResponse } from '@/types/api.types';

export interface DashboardKpi {
  newCount: number;
  inProgressCount: number;
  overdueCount: number;
  completedCount: number;
}

export const dashboardService = {
  async getKpi() {
    const response = await api.get<ApiResponse<DashboardKpi>>('/admin/dashboard');
    return response.data.data;
  },
};
