export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages?: number;
}

export interface CursorMeta {
  nextCursor?: string | null;
  previousCursor?: string | null;
  hasMore?: boolean;
}

export interface ApiMeta extends Partial<PaginationMeta>, Partial<CursorMeta> {
  requestId?: string;
  generatedAt?: string;
  cachedAt?: string;
}

export interface ApiSuccessResponse<T> {
  success: true;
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
  retryAfterSeconds?: number;
  allowedTransitions?: string[];
  latestVersion?: number;
}

/** Response thành công. Lỗi HTTP được Axios ném ra và ánh xạ bằng utils/error.ts. */
export type ApiResponse<T> = ApiSuccessResponse<T>;

export interface PaginatedResult<T> {
  items: T[];
  meta: PaginationMeta;
}

export interface CursorResult<T> {
  items: T[];
  meta: CursorMeta;
}

export interface RequestOptions {
  signal?: AbortSignal;
  requestId?: string;
}
