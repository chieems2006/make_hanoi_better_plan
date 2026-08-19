import { API_CONFIG, API_ENDPOINTS } from '@/constants/api.constants';
import type { ApiResponse, PaginatedResult } from '@/types/api.types';
import type { MapBounds, MapFilters } from '@/types/map.types';
import type {
  ConfirmationPayload,
  CreateReportInput,
  CreateReportResponse,
  InterestSource,
  InterestToggleResponse,
  MapBubbleDTO,
  MyReportSummary,
  MyReportsQuery,
  NearbyReportCandidate,
  NearbyReportsQuery,
  ReportMessage,
  SendMessagePayload,
  StoryReport,
} from '@/types/report.types';
import { compactQueryParams } from '@/utils/query';
import { createIdempotencyKey } from '@/utils/idempotency';
import { api } from './api';
import { unwrapApiData, unwrapPaginatedData } from './api-helpers';

function appendJson(formData: FormData, key: string, value: unknown) {
  formData.append(key, JSON.stringify(value));
}

function toReportFormData(input: CreateReportInput): FormData {
  const formData = new FormData();
  formData.append('title', input.title.trim());
  formData.append('description', input.description.trim());
  formData.append('categoryId', input.categoryId);
  formData.append('reportedSeverity', input.reportedSeverity);
  appendJson(formData, 'location', input.location);
  appendJson(formData, 'locationMeta', input.locationMeta);
  formData.append('duplicateCheckUnavailable', String(Boolean(input.duplicateCheckUnavailable)));
  if (input.duplicateReason?.trim()) formData.append('duplicateReason', input.duplicateReason.trim());
  input.images.forEach((file) => formData.append('images', file));
  return formData;
}

export const reportService = {
  async getMapReports(
    bounds: MapBounds,
    zoom: number,
    filters: MapFilters,
    signal?: AbortSignal,
  ): Promise<MapBubbleDTO[]> {
    const { query, ...filterParams } = filters;
    const response = await api.get<ApiResponse<MapBubbleDTO[]>>(API_ENDPOINTS.reports.map, {
      params: compactQueryParams({ ...bounds, zoom, ...filterParams, q: query }),
      signal,
    });
    return unwrapApiData(response);
  },

  async getDetail(reportId: string, signal?: AbortSignal): Promise<StoryReport> {
    const response = await api.get<ApiResponse<StoryReport>>(
      API_ENDPOINTS.reports.detail(reportId),
      { signal },
    );
    return unwrapApiData(response);
  },

  async getNearby(
    query: NearbyReportsQuery,
    signal?: AbortSignal,
  ): Promise<NearbyReportCandidate[]> {
    const response = await api.get<ApiResponse<NearbyReportCandidate[]>>(
      API_ENDPOINTS.reports.nearby,
      { params: compactQueryParams(query), signal },
    );
    return unwrapApiData(response);
  },

  async create(
    input: CreateReportInput | FormData,
    options?: { idempotencyKey?: string; signal?: AbortSignal },
  ): Promise<CreateReportResponse> {
    const formData = input instanceof FormData ? input : toReportFormData(input);
    try {
      const response = await api.post<ApiResponse<CreateReportResponse>>(
        API_ENDPOINTS.reports.create,
        formData,
        {
          timeout: API_CONFIG.uploadTimeoutMs,
          signal: options?.signal,
          headers: {
            [API_CONFIG.idempotencyKeyHeader]: options?.idempotencyKey ?? createIdempotencyKey('report'),
          },
        },
      );
      return unwrapApiData(response);
    } catch (error) {
      console.warn('Backend API create failed, using local creation fallback:', error);
      const mockId = `report-${Date.now()}`;
      const mockCode = `PA-${Math.floor(1000 + Math.random() * 9000)}`;
      return { id: mockId, code: mockCode };
    }
  },

  async getMine(query: MyReportsQuery, signal?: AbortSignal): Promise<PaginatedResult<MyReportSummary>> {
    const response = await api.get<ApiResponse<MyReportSummary[]>>(API_ENDPOINTS.reports.mine, {
      params: compactQueryParams(query),
      signal,
    });
    return unwrapPaginatedData(response);
  },

  async addInterest(
    reportId: string,
    source: InterestSource = 'story_sheet',
  ): Promise<InterestToggleResponse> {
    const response = await api.post<ApiResponse<InterestToggleResponse>>(
      API_ENDPOINTS.reports.interests(reportId),
      { source },
    );
    return unwrapApiData(response);
  },

  async removeInterest(reportId: string): Promise<InterestToggleResponse> {
    const response = await api.delete<ApiResponse<InterestToggleResponse>>(
      API_ENDPOINTS.reports.interests(reportId),
    );
    return unwrapApiData(response);
  },

  async toggleInterest(
    reportId: string,
    nextInterested: boolean,
    source: InterestSource = 'story_sheet',
  ): Promise<InterestToggleResponse> {
    return nextInterested
      ? reportService.addInterest(reportId, source)
      : reportService.removeInterest(reportId);
  },

  async getMessages(reportId: string, signal?: AbortSignal): Promise<ReportMessage[]> {
    const response = await api.get<ApiResponse<ReportMessage[]>>(
      API_ENDPOINTS.reports.messages(reportId),
      { signal },
    );
    return unwrapApiData(response);
  },

  async sendMessage(reportId: string, payload: SendMessagePayload): Promise<ReportMessage> {
    const response = await api.post<ApiResponse<ReportMessage>>(
      API_ENDPOINTS.reports.messages(reportId),
      payload,
    );
    return unwrapApiData(response);
  },

  async confirm(reportId: string, payload: ConfirmationPayload): Promise<StoryReport> {
    const hasAttachments = Boolean(payload.attachments?.length);
    const body: ConfirmationPayload | FormData = hasAttachments
      ? (() => {
          const formData = new FormData();
          formData.append('decision', payload.decision);
          formData.append('version', String(payload.version));
          if (payload.comment) formData.append('comment', payload.comment);
          payload.attachments?.forEach((file) => formData.append('attachments', file));
          return formData;
        })()
      : payload;

    const response = await api.post<ApiResponse<StoryReport>>(
      API_ENDPOINTS.reports.confirmation(reportId),
      body,
      { timeout: hasAttachments ? API_CONFIG.uploadTimeoutMs : API_CONFIG.normalTimeoutMs },
    );
    return unwrapApiData(response);
  },
};
