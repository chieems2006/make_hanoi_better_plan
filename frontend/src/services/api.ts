import axios, {
  AxiosError,
  AxiosHeaders,
  type AxiosRequestConfig,
  type InternalAxiosRequestConfig,
} from 'axios';
import { API_CONFIG, API_ENDPOINTS } from '@/constants/api.constants';
import type { ApiErrorBody, ApiResponse } from '@/types/api.types';
import type { RefreshSessionResponse } from '@/types/auth.types';

export const ACCESS_TOKEN_STORAGE_KEY = 'accessToken';
export const SESSION_EXPIRED_EVENT = 'make-hn-better:session-expired';

interface RetryableRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
  skipAuthRefresh?: boolean;
}

const baseURL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3000/api';

export const api = axios.create({
  baseURL,
  timeout: API_CONFIG.normalTimeoutMs,
  withCredentials: true,
  headers: { Accept: 'application/json' },
});

const refreshClient = axios.create({
  baseURL,
  timeout: API_CONFIG.normalTimeoutMs,
  withCredentials: true,
  headers: { Accept: 'application/json' },
});

let refreshPromise: Promise<string> | null = null;

function createRequestId() {
  return typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `req_${Date.now()}_${Math.random().toString(36).slice(2)}`;
}

function isAuthEndpoint(url?: string) {
  if (!url) return false;
  return [
    API_ENDPOINTS.auth.login,
    API_ENDPOINTS.auth.register,
    API_ENDPOINTS.auth.refresh,
    API_ENDPOINTS.auth.logout,
  ].some((endpoint) => url.includes(endpoint));
}

async function refreshAccessToken(): Promise<string> {
  if (!refreshPromise) {
    refreshPromise = refreshClient
      .post<ApiResponse<RefreshSessionResponse>>(API_ENDPOINTS.auth.refresh)
      .then((response) => {
        const token = response.data.data.accessToken;
        sessionStorage.setItem(ACCESS_TOKEN_STORAGE_KEY, token);
        return token;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const headers = AxiosHeaders.from(config.headers);
  const token = sessionStorage.getItem(ACCESS_TOKEN_STORAGE_KEY);

  if (token) headers.set('Authorization', `Bearer ${token}`);
  if (!headers.has(API_CONFIG.requestIdHeader)) {
    headers.set(API_CONFIG.requestIdHeader, createRequestId());
  }

  // Không đặt Content-Type thủ công cho FormData để browser tự thêm boundary.
  if (!(config.data instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  config.headers = headers;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<ApiErrorBody>) => {
    const responseStatus = error.response?.status;
    const original = error.config as RetryableRequestConfig | undefined;

    if (
      responseStatus !== 401
      || !original
      || original._retry
      || original.skipAuthRefresh
      || isAuthEndpoint(original.url)
    ) {
      return Promise.reject(error);
    }

    original._retry = true;

    try {
      const accessToken = await refreshAccessToken();
      original.headers = AxiosHeaders.from(original.headers);
      original.headers.set('Authorization', `Bearer ${accessToken}`);
      return api.request(original);
    } catch (refreshError) {
      sessionStorage.removeItem(ACCESS_TOKEN_STORAGE_KEY);
      if (typeof window !== 'undefined') window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
      return Promise.reject(refreshError);
    }
  },
);

export function apiRequest<T>(config: AxiosRequestConfig) {
  return api.request<ApiResponse<T>>(config);
}
