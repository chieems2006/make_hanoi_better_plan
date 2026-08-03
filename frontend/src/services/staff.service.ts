import { API_CONFIG, API_ENDPOINTS } from '@/constants/api.constants';
import type { ApiResponse, PaginatedResult } from '@/types/api.types';
import type { StoryReport } from '@/types/report.types';
import type {
  ProgressUpdatePayload,
  ResolutionPayload,
  StaffReportQuery,
  StaffTaskSummary,
  StartProcessingPayload,
} from '@/types/staff.types';
import { compactQueryParams } from '@/utils/query';
import { api } from './api';
import { unwrapApiData, unwrapPaginatedData } from './api-helpers';

export const staffService = {
  async list(query: StaffReportQuery, signal?: AbortSignal): Promise<PaginatedResult<StaffTaskSummary>> {
    const response = await api.get<ApiResponse<StaffTaskSummary[]>>(API_ENDPOINTS.staff.reports, {
      params: compactQueryParams(query),
      signal,
    });
    return unwrapPaginatedData(response);
  },

  async detail(reportId: string, signal?: AbortSignal): Promise<StoryReport> {
    const response = await api.get<ApiResponse<StoryReport>>(API_ENDPOINTS.staff.detail(reportId), { signal });
    return unwrapApiData(response);
  },

  async start(reportId: string, payload: StartProcessingPayload): Promise<StoryReport> {
    const response = await api.patch<ApiResponse<StoryReport>>(API_ENDPOINTS.staff.start(reportId), payload);
    return unwrapApiData(response);
  },

  async addProgress(reportId: string, payload: ProgressUpdatePayload): Promise<StoryReport> {
    const formData = new FormData();
    formData.append('progressNote', payload.progressNote.trim());
    formData.append('visibility', payload.visibility);
    formData.append('version', String(payload.version));
    if (payload.progressPercent !== undefined) {
      formData.append('progressPercent', String(payload.progressPercent));
    }
    payload.attachments?.forEach((file) => formData.append('attachments', file));

    const response = await api.post<ApiResponse<StoryReport>>(
      API_ENDPOINTS.staff.progress(reportId),
      formData,
      { timeout: API_CONFIG.uploadTimeoutMs },
    );
    return unwrapApiData(response);
  },

  async submitResolution(reportId: string, payload: ResolutionPayload): Promise<StoryReport> {
    const formData = new FormData();
    formData.append('actionTaken', payload.actionTaken.trim());
    formData.append('resultSummary', payload.resultSummary.trim());
    formData.append('version', String(payload.version));
    if (payload.completionLocation) {
      formData.append('completionLocation', JSON.stringify(payload.completionLocation));
    }
    payload.afterImages.forEach((file) => formData.append('afterImages', file));

    const response = await api.post<ApiResponse<StoryReport>>(
      API_ENDPOINTS.staff.resolution(reportId),
      formData,
      { timeout: API_CONFIG.uploadTimeoutMs },
    );
    return unwrapApiData(response);
  },
};
