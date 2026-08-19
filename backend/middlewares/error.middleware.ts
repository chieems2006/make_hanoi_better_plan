import { Request, Response, NextFunction } from 'express';

export function errorHandler(
  err: any,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  const statusCode = err.statusCode || err.status || 500;
  const message = err.message || 'Đã xảy ra lỗi máy chủ.';

  if (statusCode >= 500) {
    console.error('Server Error Handler Caught:', err);
  } else {
    console.warn('Operational Error:', statusCode, message);
  }

  res.status(statusCode).json({
    success: false,
    message,
    errors: err.errors || undefined,
  });
}
