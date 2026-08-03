import { REPORT_VALIDATION } from '@/constants/validation.constants';

export interface FileValidationResult {
  accepted: File[];
  rejected: Array<{ file: File; reason: string }>;
}

export function validateReportImages(files: File[], maxCount = REPORT_VALIDATION.beforeImages.maxCount): FileValidationResult {
  const accepted: File[] = [];
  const rejected: FileValidationResult['rejected'] = [];

  files.slice(0, maxCount).forEach((file) => {
    if (!REPORT_VALIDATION.image.acceptedMimeTypes.includes(file.type as never)) {
      rejected.push({ file, reason: 'Chỉ hỗ trợ JPG, PNG hoặc WebP.' });
      return;
    }
    if (file.size > REPORT_VALIDATION.image.maxSizeBytes) {
      rejected.push({ file, reason: 'Ảnh vượt quá 5 MB.' });
      return;
    }
    accepted.push(file);
  });

  files.slice(maxCount).forEach((file) => {
    rejected.push({ file, reason: `Chỉ được chọn tối đa ${maxCount} ảnh.` });
  });

  return { accepted, rejected };
}

export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const unitIndex = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const value = bytes / 1024 ** unitIndex;
  return `${value.toFixed(unitIndex === 0 ? 0 : 1)} ${units[unitIndex]}`;
}
