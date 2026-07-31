import { api } from './api';
import type { ApiResponse } from '@/types/api.types';
import type { UserProfile } from '@/types/auth.types';

export const userService = {
  async getCurrentUser() {
    const response = await api.get<ApiResponse<UserProfile>>('/auth/me');
    return response.data.data;
  },
};
