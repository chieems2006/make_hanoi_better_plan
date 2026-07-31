export interface ApiMeta {
  page?: number;
  limit?: number;
  total?: number;
  requestId?: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  meta?: ApiMeta;
}

export interface ApiErrorBody {
  success: false;
  message: string;
  code?: string;
  errors?: Record<string, string>;
  requestId?: string;
}
