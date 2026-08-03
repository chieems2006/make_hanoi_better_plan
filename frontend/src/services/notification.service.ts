import type { ApiResponse, PaginatedResult } from '@/types/api.types';
import type { NotificationItem, NotificationQuery } from '@/types/notification.types';
import { compactQueryParams } from '@/utils/query';
import { api } from './api';
import { unwrapApiData, unwrapPaginatedData } from './api-helpers';

const NOTIFICATIONS_ENDPOINT = '/notifications';

export const notificationService = {
  async list(query: NotificationQuery = {}, signal?: AbortSignal): Promise<PaginatedResult<NotificationItem>> {
    const response = await api.get<ApiResponse<NotificationItem[]>>(NOTIFICATIONS_ENDPOINT, {
      params: compactQueryParams(query),
      signal,
    });
    return unwrapPaginatedData(response);
  },

  async markRead(notificationId: string): Promise<NotificationItem> {
    const response = await api.patch<ApiResponse<NotificationItem>>(
      `${NOTIFICATIONS_ENDPOINT}/${notificationId}/read`,
    );
    return unwrapApiData(response);
  },

  async markAllRead(): Promise<{ updated: number }> {
    const response = await api.patch<ApiResponse<{ updated: number }>>(
      `${NOTIFICATIONS_ENDPOINT}/read-all`,
    );
    return unwrapApiData(response);
  },
};
