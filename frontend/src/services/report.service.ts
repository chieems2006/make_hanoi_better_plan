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
  ReportEvent,
  ReportMessage,
  SendMessagePayload,
  StoryReport,
} from '@/types/report.types';
import { initialMapReports, mapCategories } from './mock/map.mock';
import { compactQueryParams } from '@/utils/query';
import { createIdempotencyKey } from '@/utils/idempotency';
import { api } from './api';
import { unwrapApiData, unwrapPaginatedData } from './api-helpers';

const STORAGE_REPORTS_KEY = 'make-hn-better:reports-db';

function getStoredReports(): StoryReport[] {
  try {
    const raw = localStorage.getItem(STORAGE_REPORTS_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // fallback
  }
  localStorage.setItem(STORAGE_REPORTS_KEY, JSON.stringify(initialMapReports));
  return initialMapReports;
}

function saveReports(reports: StoryReport[]): void {
  try {
    localStorage.setItem(STORAGE_REPORTS_KEY, JSON.stringify(reports));
  } catch {
    // ignore storage quota issues
  }
}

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
    bounds?: MapBounds,
    zoom?: number,
    filters?: MapFilters,
    signal?: AbortSignal,
  ): Promise<MapBubbleDTO[]> {
    try {
      const { query, ...filterParams } = filters || {};
      const response = await api.get<ApiResponse<MapBubbleDTO[]>>(API_ENDPOINTS.reports.map, {
        params: compactQueryParams({ ...bounds, zoom, ...filterParams, q: query }),
        signal,
      });
      return unwrapApiData(response);
    } catch {
      let reports = getStoredReports();
      if (filters?.wardId && filters.wardId !== 'all') {
        reports = reports.filter((r) => r.ward === filters.wardId);
      }
      if (filters?.categoryId && filters.categoryId !== 'all') {
        reports = reports.filter((r) => r.category.id === filters.categoryId || r.category.code === filters.categoryId);
      }
      if (filters?.status && (filters.status as string) !== 'all') {
        reports = reports.filter((r) => r.status === filters.status);
      }
      if (filters?.query) {
        const q = filters.query.toLowerCase();
        reports = reports.filter((r) => r.title.toLowerCase().includes(q) || r.address.toLowerCase().includes(q) || r.code.toLowerCase().includes(q));
      }
      return reports.map((r) => ({
        id: r.id,
        code: r.code,
        publicLocation: r.publicLocation,
        category: r.category,
        interestCount: r.interestCount,
        priority: r.priority,
        status: r.status,
        isVerified: r.isVerified,
        title: r.title,
        summary: r.summary,
        coverImage: r.coverImage,
        updatedAt: r.updatedAt,
        version: r.version,
      }));
    }
  },

  async getDetail(reportId: string, signal?: AbortSignal): Promise<StoryReport> {
    try {
      const response = await api.get<ApiResponse<StoryReport>>(
        API_ENDPOINTS.reports.detail(reportId),
        { signal },
      );
      return unwrapApiData(response);
    } catch {
      const reports = getStoredReports();
      const found = reports.find((r) => r.id === reportId || r.code === reportId);
      if (found) return found;
      return reports[0];
    }
  },

  async getNearby(
    query: NearbyReportsQuery,
    signal?: AbortSignal,
  ): Promise<NearbyReportCandidate[]> {
    try {
      const response = await api.get<ApiResponse<NearbyReportCandidate[]>>(
        API_ENDPOINTS.reports.nearby,
        { params: compactQueryParams(query), signal },
      );
      return unwrapApiData(response);
    } catch {
      const reports = getStoredReports();
      return reports
        .filter((r) => r.category.id === query.categoryId || r.category.code === query.categoryId)
        .slice(0, 3)
        .map((r) => ({ ...r, distanceMeters: 45 }));
    }
  },

  async create(
    input: CreateReportInput | FormData,
    options?: { idempotencyKey?: string; signal?: AbortSignal },
  ): Promise<CreateReportResponse> {
    try {
      const formData = input instanceof FormData ? input : toReportFormData(input);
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
    } catch {
      const reports = getStoredReports();
      const newNum = reports.length + 140;
      const code = `HN-2026-${String(newNum).padStart(5, '0')}`;
      const id = `report-custom-${Date.now()}`;

      let title = 'Phản ánh mới tạo';
      let description = 'Mô tả phản ánh mới';
      let categoryId = 'roads';
      let lat = 21.0285;
      let lng = 105.8342;
      let ward = 'Ba Đình';
      let address = 'Phố Ba Đình, Hà Nội';

      if (!(input instanceof FormData)) {
        title = input.title;
        description = input.description;
        categoryId = input.categoryId;
        lat = input.location.coordinates[1];
        lng = input.location.coordinates[0];
        ward = input.locationMeta?.wardName || 'Ba Đình';
        address = input.locationMeta?.formattedAddress || `${ward}, Hà Nội`;
      } else {
        title = (input.get('title') as string) || title;
        description = (input.get('description') as string) || description;
        categoryId = (input.get('categoryId') as string) || categoryId;
      }

      const matchedCategory = mapCategories.find((c) => c.id === categoryId || c.code === categoryId) || mapCategories[0];

      const newReport: StoryReport = {
        id,
        code,
        title,
        summary: description.slice(0, 100),
        address,
        ward,
        category: matchedCategory,
        interestCount: 1,
        isInterested: false,
        priority: 'medium',
        status: 'new',
        isVerified: false,
        publicLocation: { lat, lng },
        coverImage: { url: '/report-images/roads.svg', alt: title },
        updatedAt: new Date().toISOString(),
        version: 1,
        allowedActions: ['toggle_interest'],
        images: [
          {
            id: `img-before-${Date.now()}`,
            stage: 'before',
            url: '/report-images/roads.svg',
            alt: 'Ảnh hiện trạng vừa gửi',
            createdAt: new Date().toISOString(),
          },
        ],
        events: [
          {
            id: `evt-${Date.now()}`,
            label: 'Mới gửi phản ánh',
            detail: 'Người dân gửi phản ánh lên hệ thống. Đang chờ quản trị viên tiếp nhận.',
            occurredAt: new Date().toISOString(),
            actorRole: 'CITIZEN',
          },
        ],
        messages: [],
      };

      reports.unshift(newReport);
      saveReports(reports);
      return { id, code, status: 'new', version: 1 };
    }
  },

  async getMine(query: MyReportsQuery, signal?: AbortSignal): Promise<PaginatedResult<MyReportSummary>> {
    try {
      const response = await api.get<ApiResponse<MyReportSummary[]>>(API_ENDPOINTS.reports.mine, {
        params: compactQueryParams(query),
        signal,
      });
      return unwrapPaginatedData(response);
    } catch {
      const reports = getStoredReports();
      let filtered = reports;
      if (query.status) filtered = filtered.filter((r) => r.status === query.status);

      const items: MyReportSummary[] = filtered.map((r) => ({
        id: r.id,
        code: r.code,
        title: r.title,
        category: r.category,
        ward: { id: r.ward, code: r.ward.toUpperCase(), name: r.ward, type: 'ward' },
        status: r.status,
        priority: r.priority,
        interestCount: r.interestCount,
        updatedAt: r.updatedAt,
        coverImage: r.coverImage,
      }));

      return {
        items,
        meta: {
          page: 1,
          limit: 20,
          total: items.length,
          totalPages: 1,
        },
      };
    }
  },

  async addInterest(
    reportId: string,
    source: InterestSource = 'story_sheet',
  ): Promise<InterestToggleResponse> {
    try {
      const response = await api.post<ApiResponse<InterestToggleResponse>>(
        API_ENDPOINTS.reports.interests(reportId),
        { source },
      );
      return unwrapApiData(response);
    } catch {
      const reports = getStoredReports();
      const item = reports.find((r) => r.id === reportId);
      if (item) {
        item.isInterested = true;
        item.interestCount += 1;
        saveReports(reports);
        return { reportId, isInterested: true, interestCount: item.interestCount, version: item.version };
      }
      return { reportId, isInterested: true, interestCount: 1, version: 1 };
    }
  },

  async removeInterest(reportId: string): Promise<InterestToggleResponse> {
    try {
      const response = await api.delete<ApiResponse<InterestToggleResponse>>(
        API_ENDPOINTS.reports.interests(reportId),
      );
      return unwrapApiData(response);
    } catch {
      const reports = getStoredReports();
      const item = reports.find((r) => r.id === reportId);
      if (item) {
        item.isInterested = false;
        item.interestCount = Math.max(0, item.interestCount - 1);
        saveReports(reports);
        return { reportId, isInterested: false, interestCount: item.interestCount, version: item.version };
      }
      return { reportId, isInterested: false, interestCount: 0, version: 1 };
    }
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
    try {
      const response = await api.get<ApiResponse<ReportMessage[]>>(
        API_ENDPOINTS.reports.messages(reportId),
        { signal },
      );
      return unwrapApiData(response);
    } catch {
      const reports = getStoredReports();
      const item = reports.find((r) => r.id === reportId);
      return item?.messages || [];
    }
  },

  async sendMessage(reportId: string, payload: SendMessagePayload): Promise<ReportMessage> {
    try {
      const response = await api.post<ApiResponse<ReportMessage>>(
        API_ENDPOINTS.reports.messages(reportId),
        payload,
      );
      return unwrapApiData(response);
    } catch {
      const reports = getStoredReports();
      const item = reports.find((r) => r.id === reportId);
      const newMsg: ReportMessage = {
        id: `msg-${Date.now()}`,
        author: 'Người dùng',
        authorRole: 'CITIZEN',
        content: payload.body,
        createdAt: new Date().toISOString(),
        visibility: payload.visibility || 'public',
      };
      if (item) {
        item.messages.push(newMsg);
        saveReports(reports);
      }
      return newMsg;
    }
  },

  async confirm(reportId: string, payload: ConfirmationPayload): Promise<StoryReport> {
    try {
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
    } catch {
      const reports = getStoredReports();
      const item = reports.find((r) => r.id === reportId);
      if (!item) throw new Error('Không tìm thấy phản ánh.');

      const now = new Date().toISOString();
      if (payload.decision === 'accept') {
        item.status = 'completed';
        item.events.push({
          id: `evt-${Date.now()}`,
          label: 'Người dân xác nhận hoàn thành',
          detail: payload.comment || 'Người dân đã xác nhận kết quả xử lý thỏa đáng và đóng phản ánh.',
          occurredAt: now,
          actorRole: 'CITIZEN',
        });
      } else {
        item.status = 'rework';
        item.events.push({
          id: `evt-${Date.now()}`,
          label: 'Người dân yêu cầu xử lý lại',
          detail: payload.comment ? `Lý do làm lại: ${payload.comment}` : 'Kết quả chưa đạt yêu cầu của người dân.',
          occurredAt: now,
          actorRole: 'CITIZEN',
        });
      }
      item.updatedAt = now;
      item.version += 1;
      saveReports(reports);
      return item;
    }
  },
};
