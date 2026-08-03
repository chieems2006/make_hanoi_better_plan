import { API_ENDPOINTS } from '@/constants/api.constants';
import type { AdminReportSummary, AdminReportsQuery, AssignmentPayload, TriagePayload } from '@/types/admin.types';
import type { ApiResponse, PaginatedResult } from '@/types/api.types';
import type { StoryReport } from '@/types/report.types';
import { compactQueryParams } from '@/utils/query';
import { api } from './api';
import { unwrapApiData, unwrapPaginatedData } from './api-helpers';

export const adminService = {
  async listReports(query: AdminReportsQuery, signal?: AbortSignal): Promise<PaginatedResult<AdminReportSummary>> {
    const response = await api.get<ApiResponse<AdminReportSummary[]>>(API_ENDPOINTS.admin.reports, {
      params: compactQueryParams(query),
      signal,
    });
    return unwrapPaginatedData(response);
  },

  async getReport(reportId: string, signal?: AbortSignal): Promise<StoryReport> {
    const response = await api.get<ApiResponse<StoryReport>>(
      API_ENDPOINTS.admin.reportDetail(reportId),
      { signal },
    );
    return unwrapApiData(response);
  },

  async triage(reportId: string, payload: TriagePayload): Promise<StoryReport> {
    const response = await api.patch<ApiResponse<StoryReport>>(
      API_ENDPOINTS.admin.triage(reportId),
      payload,
    );
    return unwrapApiData(response);
  },

  async assign(reportId: string, payload: AssignmentPayload): Promise<StoryReport> {
    const response = await api.patch<ApiResponse<StoryReport>>(
      API_ENDPOINTS.admin.assign(reportId),
      payload,
    );
    return unwrapApiData(response);
  },
};
