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

const MOCK_USERS: Record<string, UserProfile> = {
  'admin@hanoi.gov.vn': {
    id: 'u-admin-01',
    email: 'admin@hanoi.gov.vn',
    fullName: 'Quản trị viên Hà Nội',
    role: 'ADMIN',
    status: 'active',
  },
  'canbo@hanoi.gov.vn': {
    id: 'u-staff-01',
    email: 'canbo@hanoi.gov.vn',
    fullName: 'Cán bộ Nguyễn Văn Bình',
    role: 'STAFF',
    departmentId: 'DEPT_GIAOTHONG',
    wardIds: ['W01', 'W02'],
    status: 'active',
  },
  'nguoidan@gmail.com': {
    id: 'u-citizen-01',
    email: 'nguoidan@gmail.com',
    fullName: 'Trần Thị Mai',
    role: 'CITIZEN',
    status: 'active',
  },
};

const MOCK_SESSION_KEY = 'mock_user_session';

export const authService = {
  async register(payload: RegisterPayload): Promise<RegisterResponse> {
    try {
      const response = await api.post<ApiResponse<RegisterResponse>>(
        API_ENDPOINTS.auth.register,
        payload
      );
      const result = unwrapApiData(response);
      if (result.accessToken) sessionStorage.setItem(ACCESS_TOKEN_STORAGE_KEY, result.accessToken);
      return result;
    } catch {
      const mockUser: UserProfile = {
        id: `u-${Date.now()}`,
        email: payload.email,
        fullName: payload.fullName,
        role: 'CITIZEN',
        status: 'active',
      };
      const accessToken = `mock_token_${Date.now()}`;
      sessionStorage.setItem(ACCESS_TOKEN_STORAGE_KEY, accessToken);
      sessionStorage.setItem(MOCK_SESSION_KEY, JSON.stringify(mockUser));
      return { accessToken, user: mockUser };
    }
  },

  async login(payload: LoginPayload): Promise<LoginResponse> {
    try {
      const response = await api.post<ApiResponse<LoginResponse>>(
        API_ENDPOINTS.auth.login,
        payload
      );
      const result = unwrapApiData(response);
      sessionStorage.setItem(ACCESS_TOKEN_STORAGE_KEY, result.accessToken);
      sessionStorage.removeItem(MOCK_SESSION_KEY);
      return result;
    } catch {
      // Fallback for demo logins if backend API server is unavailable or throws error
      const normalizedEmail = payload.email.trim().toLowerCase();
      const mockUser = MOCK_USERS[normalizedEmail] ?? {
        id: `u-${Date.now()}`,
        email: normalizedEmail,
        fullName: normalizedEmail.split('@')[0],
        role: normalizedEmail.includes('admin') ? 'ADMIN' : normalizedEmail.includes('canbo') ? 'STAFF' : 'CITIZEN',
        status: 'active',
      };

      const accessToken = `mock_token_${Date.now()}`;
      sessionStorage.setItem(ACCESS_TOKEN_STORAGE_KEY, accessToken);
      sessionStorage.setItem(MOCK_SESSION_KEY, JSON.stringify(mockUser));
      return { accessToken, user: mockUser };
    }
  },

  async me(): Promise<UserProfile> {
    const mockSession = sessionStorage.getItem(MOCK_SESSION_KEY);
    const token = sessionStorage.getItem(ACCESS_TOKEN_STORAGE_KEY);
    if (mockSession && token && token.startsWith('mock_token_')) {
      return JSON.parse(mockSession) as UserProfile;
    }
    try {
      const response = await api.get<ApiResponse<UserProfile>>(API_ENDPOINTS.auth.me);
      return unwrapApiData(response);
    } catch (err) {
      if (mockSession) {
        return JSON.parse(mockSession) as UserProfile;
      }
      throw err;
    }
  },

  async refresh(): Promise<RefreshSessionResponse> {
    try {
      const response = await api.post<ApiResponse<RefreshSessionResponse>>(
        API_ENDPOINTS.auth.refresh,
        undefined
      );
      const result = unwrapApiData(response);
      sessionStorage.setItem(ACCESS_TOKEN_STORAGE_KEY, result.accessToken);
      return result;
    } catch {
      const mockSession = sessionStorage.getItem(MOCK_SESSION_KEY);
      if (mockSession) {
        const mockUser = JSON.parse(mockSession) as UserProfile;
        const accessToken = `mock_token_${Date.now()}`;
        sessionStorage.setItem(ACCESS_TOKEN_STORAGE_KEY, accessToken);
        return { accessToken, user: mockUser };
      }
      throw new Error('No active session');
    }
  },

  async logout(): Promise<void> {
    try {
      await api.post(API_ENDPOINTS.auth.logout);
    } catch {
      // Ignore network errors on logout
    } finally {
      sessionStorage.removeItem(ACCESS_TOKEN_STORAGE_KEY);
      sessionStorage.removeItem(MOCK_SESSION_KEY);
    }
  },
};
