import { API_ENDPOINTS } from '@/constants/api.constants';
import type { ApiResponse } from '@/types/api.types';
import type {
  LoginPayload,
  LoginResponse,
  RefreshSessionResponse,
  RegisterPayload,
  RegisterResponse,
  UserProfile,
} from '@/types/auth.types';
import { ACCESS_TOKEN_STORAGE_KEY, api } from './api';
import { unwrapApiData } from './api-helpers';

export const authService = {
  async register(payload: RegisterPayload): Promise<RegisterResponse> {
    const response = await api.post<ApiResponse<RegisterResponse>>(
      API_ENDPOINTS.auth.register,
      payload
    );
    const result = unwrapApiData(response);
    if (result.accessToken) sessionStorage.setItem(ACCESS_TOKEN_STORAGE_KEY, result.accessToken);
    return result;
  },

  async login(payload: LoginPayload): Promise<LoginResponse> {
    const response = await api.post<ApiResponse<LoginResponse>>(
      API_ENDPOINTS.auth.login,
      payload
    );
    const result = unwrapApiData(response);
    sessionStorage.setItem(ACCESS_TOKEN_STORAGE_KEY, result.accessToken);
    return result;
  },

  async me(): Promise<UserProfile> {
    const response = await api.get<ApiResponse<UserProfile>>(API_ENDPOINTS.auth.me);
    return unwrapApiData(response);
  },

  async refresh(): Promise<RefreshSessionResponse> {
    const response = await api.post<ApiResponse<RefreshSessionResponse>>(
      API_ENDPOINTS.auth.refresh,
      undefined
    );
    const result = unwrapApiData(response);
    sessionStorage.setItem(ACCESS_TOKEN_STORAGE_KEY, result.accessToken);
    return result;
  },

  async logout(): Promise<void> {
    try {
      await api.post(API_ENDPOINTS.auth.logout);
    } finally {
      sessionStorage.removeItem(ACCESS_TOKEN_STORAGE_KEY);
    }
  },
};
