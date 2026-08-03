import axios from 'axios';
import type { ApiErrorBody } from '@/types/api.types';

export interface AppErrorInfo {
  message: string;
  code?: string;
  status?: number;
  requestId?: string;
  fieldErrors: Record<string, string>;
  retryAfterSeconds?: number;
  isConflict: boolean;
  isUnauthorized: boolean;
}

const DEFAULT_MESSAGE = 'Đã xảy ra lỗi. Vui lòng thử lại.';

export function getErrorInfo(error: unknown): AppErrorInfo {
  if (axios.isAxiosError<ApiErrorBody>(error)) {
    const body = error.response?.data;
    return {
      message: body?.message ?? (error.code === 'ECONNABORTED' ? 'Yêu cầu mất quá nhiều thời gian.' : 'Không thể kết nối máy chủ.'),
      code: body?.code,
      status: error.response?.status,
      requestId: body?.requestId ?? error.response?.headers?.['x-request-id'],
      fieldErrors: body?.errors ?? {},
      retryAfterSeconds: body?.retryAfterSeconds,
      isConflict: error.response?.status === 409,
      isUnauthorized: error.response?.status === 401 || error.response?.status === 403,
    };
  }

  if (error instanceof Error) {
    return {
      message: error.message || DEFAULT_MESSAGE,
      fieldErrors: {},
      isConflict: false,
      isUnauthorized: false,
    };
  }

  return {
    message: DEFAULT_MESSAGE,
    fieldErrors: {},
    isConflict: false,
    isUnauthorized: false,
  };
}

export function getErrorMessage(error: unknown): string {
  return getErrorInfo(error).message;
}

export function getShortRequestId(requestId?: string): string | null {
  if (!requestId) return null;
  return requestId.length <= 12 ? requestId : `${requestId.slice(0, 8)}…`;
}
