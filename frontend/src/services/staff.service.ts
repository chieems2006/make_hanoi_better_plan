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

const STORAGE_REPORTS_KEY = 'make-hn-better:reports-db';

function getStoredReports(): StoryReport[] {
  try {
    const raw = localStorage.getItem(STORAGE_REPORTS_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // fallback
  }
  return [];
}

function saveReports(reports: StoryReport[]): void {
  try {
    localStorage.setItem(STORAGE_REPORTS_KEY, JSON.stringify(reports));
  } catch {
    // ignore
  }
}

export const staffService = {
  async list(query: StaffReportQuery, signal?: AbortSignal): Promise<PaginatedResult<StaffTaskSummary>> {
    try {
      const response = await api.get<ApiResponse<StaffTaskSummary[]>>(API_ENDPOINTS.staff.reports, {
        params: compactQueryParams(query),
        signal,
      });
      return unwrapPaginatedData(response);
    } catch {
      let reports = getStoredReports();

      if (query.tab === 'new_assigned') {
        reports = reports.filter((r) => r.status === 'accepted' || r.status === 'in_progress');
      } else if (query.tab === 'rework') {
        reports = reports.filter((r) => r.status === 'rework');
      } else if (query.tab === 'completed') {
        reports = reports.filter((r) => r.status === 'pending_confirmation' || r.status === 'completed');
      }

      if (query.status && query.status !== 'all') {
        reports = reports.filter((r) => r.status === query.status);
      }

      const items: StaffTaskSummary[] = reports.map((r) => ({
        id: r.id,
        code: r.code,
        title: r.title,
        address: r.address,
        categoryName: r.category.name,
        status: r.status,
        priority: r.priority,
        dueAt: r.dueAt || new Date().toISOString(),
        version: r.version,
        coverImage: r.coverImage?.url || '/report-images/roads.svg',
      }));

      return {
        items,
        meta: {
          page: query.page || 1,
          limit: query.limit || 20,
          total: items.length,
          totalPages: 1,
        },
      };
    }
  },

  async detail(reportId: string, signal?: AbortSignal): Promise<StoryReport> {
    try {
      const response = await api.get<ApiResponse<StoryReport>>(API_ENDPOINTS.staff.detail(reportId), { signal });
      return unwrapApiData(response);
    } catch {
      const reports = getStoredReports();
      const item = reports.find((r) => r.id === reportId || r.code === reportId);
      if (item) return item;
      throw new Error('Không tìm thấy nhiệm vụ.');
    }
  },

  async start(reportId: string, payload: StartProcessingPayload): Promise<StoryReport> {
    try {
      const response = await api.patch<ApiResponse<StoryReport>>(API_ENDPOINTS.staff.start(reportId), payload);
      return unwrapApiData(response);
    } catch {
      const reports = getStoredReports();
      const item = reports.find((r) => r.id === reportId || r.code === reportId);
      if (!item) throw new Error('Không tìm thấy nhiệm vụ.');

      const now = new Date().toISOString();
      item.status = 'in_progress';
      item.events.push({
        id: `evt-${Date.now()}`,
        label: 'Bắt đầu xử lý',
        detail: 'Nhân viên đã đến vị trí kiểm tra và bắt đầu thi công/khắc phục sự cố.',
        occurredAt: now,
        actorRole: 'STAFF',
      });
      item.updatedAt = now;
      item.version += 1;
      saveReports(reports);
      return item;
    }
  },

  async addProgress(reportId: string, payload: ProgressUpdatePayload): Promise<StoryReport> {
    try {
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
    } catch {
      const reports = getStoredReports();
      const item = reports.find((r) => r.id === reportId || r.code === reportId);
      if (!item) throw new Error('Không tìm thấy nhiệm vụ.');

      const now = new Date().toISOString();
      item.events.push({
        id: `evt-${Date.now()}`,
        label: 'Cập nhật tiến độ',
        detail: payload.progressNote,
        occurredAt: now,
        actorRole: 'STAFF',
      });
      item.updatedAt = now;
      saveReports(reports);
      return item;
    }
  },

  async submitResolution(reportId: string, payload: ResolutionPayload): Promise<StoryReport> {
    try {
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
    } catch {
      const reports = getStoredReports();
      const item = reports.find((r) => r.id === reportId || r.code === reportId);
      if (!item) throw new Error('Không tìm thấy nhiệm vụ.');

      const now = new Date().toISOString();
      item.status = 'pending_confirmation';

      item.images.push({
        id: `img-after-${Date.now()}`,
        stage: 'after',
        url: '/report-images/roads.svg',
        alt: 'Ảnh bằng chứng kết quả xử lý',
        createdAt: now,
      });

      item.events.push({
        id: `evt-${Date.now()}`,
        label: 'Đã xử lý xong - Nộp kết quả',
        detail: `Hành động: ${payload.actionTaken}. Kết quả: ${payload.resultSummary}. Phản ánh chuyển sang trạng thái chờ người dân xác nhận nghiệm thu.`,
        occurredAt: now,
        actorRole: 'STAFF',
      });

      item.updatedAt = now;
      item.version += 1;
      saveReports(reports);
      return item;
    }
  },
};
