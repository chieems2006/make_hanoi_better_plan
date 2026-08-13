export const REPORT_VALIDATION = {
  title: {
    minLength: 5,
    maxLength: 120,
  },
  description: {
    minLength: 10,
    maxLength: 2_000,
  },
  beforeImages: {
    minCount: 1,
    maxCount: 5,
  },
  afterImages: {
    minCount: 1,
    maxCount: 5,
  },
  image: {
    maxSizeBytes: 5 * 1024 * 1024,
    acceptedMimeTypes: ['image/jpeg', 'image/png', 'image/webp'],
    acceptedExtensions: ['.jpg', '.jpeg', '.png', '.webp'],
  },
  nearbyDuplicateRadiusMeters: 50,
} as const;

export const MESSAGE_VALIDATION = {
  minLength: 1,
  maxLength: 500,
} as const;

export const PASSWORD_VALIDATION = {
  /**
   * SRS yêu cầu kiểm tra độ mạnh nhưng không chốt số ký tự cụ thể.
   * Giá trị này là quy ước frontend và phải được đồng bộ với API contract.
   */
  minLength: 8,
} as const;
