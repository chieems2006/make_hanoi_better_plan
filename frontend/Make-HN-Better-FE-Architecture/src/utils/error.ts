import axios from 'axios';
import type { ApiErrorBody } from '@/types/api.types';

export function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError<ApiErrorBody>(error)) {
    return error.response?.data?.message ?? 'Không thể kết nối máy chủ.';
  }
  return error instanceof Error ? error.message : 'Đã xảy ra lỗi không xác định.';
}
