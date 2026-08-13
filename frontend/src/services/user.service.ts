import { API_ENDPOINTS } from '@/constants/api.constants';
import type { ApiResponse } from '@/types/api.types';
import type { UserProfile } from '@/types/auth.types';
import { api } from './api';
import { unwrapApiData } from './api-helpers';

export const userService = {
  async getCurrentUser(signal?: AbortSignal): Promise<UserProfile> {
    const response = await api.get<ApiResponse<UserProfile>>(API_ENDPOINTS.auth.me, { signal });
    return unwrapApiData(response);
  },
};
