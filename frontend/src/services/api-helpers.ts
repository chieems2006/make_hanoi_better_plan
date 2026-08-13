import type { AxiosResponse } from 'axios';
import type { ApiResponse, PaginatedResult, PaginationMeta } from '@/types/api.types';

export function unwrapApiData<T>(response: AxiosResponse<ApiResponse<T>>): T {
  return response.data.data;
}

export function unwrapPaginatedData<T>(
  response: AxiosResponse<ApiResponse<T[]>>,
): PaginatedResult<T> {
  const meta = response.data.meta;
  const page = meta?.page ?? 1;
  const limit = meta?.limit ?? response.data.data.length;
  const total = meta?.total ?? response.data.data.length;

  const pagination: PaginationMeta = {
    page,
    limit,
    total,
    totalPages: meta?.totalPages ?? Math.max(1, Math.ceil(total / Math.max(1, limit))),
  };

  return { items: response.data.data, meta: pagination };
}
