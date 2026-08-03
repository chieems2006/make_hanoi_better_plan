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

const DEMO_USERS: Record<string, UserProfile> = {
  'citizen@hanoi.gov.vn': {
    id: 'usr-citizen-01',
    fullName: 'Nguyễn Văn An',
    email: 'citizen@hanoi.gov.vn',
    phone: '0912345678',
    role: 'CITIZEN',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
  },
  'admin@hanoi.gov.vn': {
    id: 'usr-admin-01',
    fullName: 'Quản trị viên Đô thị Hà Nội',
    email: 'admin@hanoi.gov.vn',
    phone: '0901234567',
    role: 'ADMIN',
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
  },
  'staff.badinh@hanoi.gov.vn': {
    id: 'usr-staff-01',
    fullName: 'Trần Văn Bình (Đội Đô thị Ba Đình)',
    email: 'staff.badinh@hanoi.gov.vn',
    phone: '0987654321',
    role: 'STAFF',
    avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150',
  },
};

const USER_SESSION_KEY = 'make-hn-better:current-user';

export const authService = {
  async register(payload: RegisterPayload): Promise<RegisterResponse> {
    try {
      const response = await api.post<ApiResponse<RegisterResponse>>(
        API_ENDPOINTS.auth.register,
        payload,
      );
      const result = unwrapApiData(response);
      if (result.accessToken) sessionStorage.setItem(ACCESS_TOKEN_STORAGE_KEY, result.accessToken);
      return result;
    } catch {
      const token = `mock-jwt-token-${Date.now()}`;
      const newUser: UserProfile = {
        id: `usr-${Date.now()}`,
        fullName: payload.fullName,
        email: payload.email,
        phone: payload.phone,
        role: 'CITIZEN',
      };
      sessionStorage.setItem(ACCESS_TOKEN_STORAGE_KEY, token);
      sessionStorage.setItem(USER_SESSION_KEY, JSON.stringify(newUser));
      return { accessToken: token, user: newUser };
    }
  },

  async login(payload: LoginPayload): Promise<LoginResponse> {
    try {
      const response = await api.post<ApiResponse<LoginResponse>>(
        API_ENDPOINTS.auth.login,
        payload,
      );
      const result = unwrapApiData(response);
      sessionStorage.setItem(ACCESS_TOKEN_STORAGE_KEY, result.accessToken);
      sessionStorage.setItem(USER_SESSION_KEY, JSON.stringify(result.user));
      return result;
    } catch {
      const emailLower = payload.email.toLowerCase().trim();
      const matchedUser = DEMO_USERS[emailLower] || {
        id: `usr-${Date.now()}`,
        fullName: emailLower.split('@')[0] || 'Người dùng Hà Nội',
        email: emailLower,
        phone: '0912345678',
        role: emailLower.includes('admin') ? 'ADMIN' : emailLower.includes('staff') ? 'STAFF' : 'CITIZEN',
      };

      const token = `mock-jwt-token-${Date.now()}`;
      sessionStorage.setItem(ACCESS_TOKEN_STORAGE_KEY, token);
      sessionStorage.setItem(USER_SESSION_KEY, JSON.stringify(matchedUser));
      return { accessToken: token, user: matchedUser };
    }
  },

  async me(): Promise<UserProfile> {
    try {
      const response = await api.get<ApiResponse<UserProfile>>(API_ENDPOINTS.auth.me);
      const user = unwrapApiData(response);
      sessionStorage.setItem(USER_SESSION_KEY, JSON.stringify(user));
      return user;
    } catch {
      const savedUserJson = sessionStorage.getItem(USER_SESSION_KEY);
      if (savedUserJson) {
        try {
          return JSON.parse(savedUserJson) as UserProfile;
        } catch {
          // ignore
        }
      }
      return DEMO_USERS['citizen@hanoi.gov.vn'];
    }
  },

  async refresh(): Promise<RefreshSessionResponse> {
    try {
      const response = await api.post<ApiResponse<RefreshSessionResponse>>(
        API_ENDPOINTS.auth.refresh,
        undefined,
      );
      const result = unwrapApiData(response);
      sessionStorage.setItem(ACCESS_TOKEN_STORAGE_KEY, result.accessToken);
      return result;
    } catch {
      const token = `mock-jwt-token-${Date.now()}`;
      sessionStorage.setItem(ACCESS_TOKEN_STORAGE_KEY, token);
      return { accessToken: token };
    }
  },

  async logout(): Promise<void> {
    try {
      await api.post(API_ENDPOINTS.auth.logout);
    } catch {
      // ignore network errors on logout
    } finally {
      sessionStorage.removeItem(ACCESS_TOKEN_STORAGE_KEY);
      sessionStorage.removeItem(USER_SESSION_KEY);
    }
  },
};
