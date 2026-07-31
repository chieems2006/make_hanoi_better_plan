import { api } from './api';
import type { ApiResponse } from '@/types/api.types';
import type { LoginPayload, UserProfile } from '@/types/auth.types';

export const authService = {
  async login(payload: LoginPayload) {
    const response = await api.post<ApiResponse<{ accessToken: string; user: UserProfile }>>('/auth/login', payload);
    return response.data.data;
  },
  async me() {
    const response = await api.get<ApiResponse<UserProfile>>('/auth/me');
    return response.data.data;
  },
};
