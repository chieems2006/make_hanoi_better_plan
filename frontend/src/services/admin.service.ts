import { API_ENDPOINTS } from '@/constants/api.constants';
import type { AdminReportSummary, AdminReportsQuery, AssignmentPayload, TriagePayload } from '@/types/admin.types';
import type { ApiResponse, PaginatedResult } from '@/types/api.types';
import type { StoryReport } from '@/types/report.types';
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

export const adminService = {
  async listReports(query: AdminReportsQuery, signal?: AbortSignal): Promise<PaginatedResult<AdminReportSummary>> {
    try {
      const response = await api.get<ApiResponse<AdminReportSummary[]>>(API_ENDPOINTS.admin.reports, {
        params: compactQueryParams(query),
        signal,
      });
      return unwrapPaginatedData(response);
    } catch {
      let reports = getStoredReports();
      if (query.status && query.status !== 'all') {
        reports = reports.filter((r) => r.status === query.status);
      }
      if (query.priority && query.priority !== 'all') {
        reports = reports.filter((r) => r.priority === query.priority);
      }
      if (query.wardId && query.wardId !== 'all') {
        reports = reports.filter((r) => r.ward === query.wardId);
      }

      const items: AdminReportSummary[] = reports.map((r) => ({
        id: r.id,
        code: r.code,
        title: r.title,
        address: r.address,
        wardName: r.ward,
        categoryName: r.category.name,
        status: r.status,
        priority: r.priority,
        interestCount: r.interestCount,
        version: r.version,
        submittedAt: r.updatedAt,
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

  async getReport(reportId: string, signal?: AbortSignal): Promise<StoryReport> {
    try {
      const response = await api.get<ApiResponse<StoryReport>>(
        API_ENDPOINTS.admin.reportDetail(reportId),
        { signal },
      );
      return unwrapApiData(response);
    } catch {
      const reports = getStoredReports();
      const item = reports.find((r) => r.id === reportId || r.code === reportId);
      if (item) return item;
      throw new Error('Không tìm thấy phản ánh trong hệ thống quản trị.');
    }
  },

  async triage(reportId: string, payload: TriagePayload): Promise<StoryReport> {
    try {
      const response = await api.patch<ApiResponse<StoryReport>>(
        API_ENDPOINTS.admin.triage(reportId),
        payload,
      );
      return unwrapApiData(response);
    } catch {
      const reports = getStoredReports();
      const item = reports.find((r) => r.id === reportId || r.code === reportId);
      if (!item) throw new Error('Không tìm thấy phản ánh để tiếp nhận.');

      const now = new Date().toISOString();
      if (payload.action === 'accept') {
        item.status = 'accepted';
        if (payload.priority) item.priority = payload.priority;
        item.events.push({
          id: `evt-${Date.now()}`,
          label: 'Quản trị viên đã tiếp nhận',
          detail: payload.note || payload.reason || 'Phản ánh hợp lệ, đã tiếp nhận và sẵn sàng phân công.',
          occurredAt: now,
          actorRole: 'ADMIN',
        });
      } else if (payload.action === 'reject') {
        item.status = 'rejected';
        item.events.push({
          id: `evt-${Date.now()}`,
          label: 'Phản ánh bị từ chối',
          detail: payload.reason ? `Lý do từ chối: ${payload.reason}` : 'Nội dung không đạt tiêu chuẩn tiếp nhận.',
          occurredAt: now,
          actorRole: 'ADMIN',
        });
      } else if (payload.action === 'duplicate') {
        item.status = 'duplicate';
        const dupeId = payload.duplicateOf || payload.note || '';
        item.duplicateOf = dupeId ? { id: dupeId, code: dupeId } : null;
        item.events.push({
          id: `evt-${Date.now()}`,
          label: 'Đánh dấu phản ánh trùng',
          detail: payload.reason ? `Lý do: ${payload.reason}` : 'Nội dung trùng lặp với phản ánh trước đó.',
          occurredAt: now,
          actorRole: 'ADMIN',
        });
      }

      item.updatedAt = now;
      item.version += 1;
      saveReports(reports);
      return item;
    }
  },

  async assign(reportId: string, payload: AssignmentPayload): Promise<StoryReport> {
    try {
      const response = await api.patch<ApiResponse<StoryReport>>(
        API_ENDPOINTS.admin.assign(reportId),
        payload,
      );
      return unwrapApiData(response);
    } catch {
      const reports = getStoredReports();
      const item = reports.find((r) => r.id === reportId || r.code === reportId);
      if (!item) throw new Error('Không tìm thấy phản ánh để phân công.');

      const now = new Date().toISOString();
      item.events.push({
        id: `evt-${Date.now()}`,
        label: 'Đã phân công nhân viên xử lý',
        detail: `Đã phân công cho ${payload.assignedToStaffId || payload.assignedTo || 'đơn vị địa bàn'}. Hạn xử lý: ${payload.dueAt ? new Date(payload.dueAt).toLocaleDateString('vi-VN') : 'Tiêu chuẩn'}`,
        occurredAt: now,
        actorRole: 'ADMIN',
      });

      if (item.status === 'accepted' || item.status === 'new') {
        item.status = 'in_progress';
      }

      item.dueAt = payload.dueAt || null;
      item.updatedAt = now;
      item.version += 1;
      saveReports(reports);
      return item;
    }
  },
};
