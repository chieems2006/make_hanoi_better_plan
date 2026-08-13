import { API_ENDPOINTS } from '@/constants/api.constants';
import type { ApiResponse } from '@/types/api.types';
import type { CategorySummary } from '@/types/report.types';
import { api } from './api';
import { unwrapApiData } from './api-helpers';

export type CategoryDTO = CategorySummary;

type QuerySignalInput = AbortSignal | { signal?: AbortSignal };

function resolveSignal(input?: QuerySignalInput): AbortSignal | undefined {
  if (!input) return undefined;
  return 'aborted' in input ? input : input.signal;
}

export const categoryService = {
  async getActive(input?: QuerySignalInput): Promise<CategorySummary[]> {
    const response = await api.get<ApiResponse<CategorySummary[]>>(API_ENDPOINTS.categories, {
      params: { active: true },
      signal: resolveSignal(input),
    });
    return unwrapApiData(response);
  },
};
