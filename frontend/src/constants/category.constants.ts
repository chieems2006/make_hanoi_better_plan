/**
 * Palette mặc định theo SRS, chỉ dùng làm fallback/presentation.
 * Danh mục active, code, tên, icon và màu chính thức phải lấy từ API /categories;
 * không dùng danh sách này để thay thế dữ liệu cấu hình backend.
 */
export const DEFAULT_CATEGORY_PRESENTATION = [
  { name: 'Đường, vỉa hè', color: '#D97736' },
  { name: 'Chiếu sáng', color: '#B77900' },
  { name: 'Cây xanh', color: '#438A66' },
  { name: 'Thoát nước', color: '#357CA5' },
  { name: 'Vệ sinh', color: '#765A87' },
  { name: 'Trật tự đô thị', color: '#A62B34' },
] as const;

export const FALLBACK_CATEGORY_COLOR = '#607D6B';
export const ALL_CATEGORIES_FILTER_VALUE = 'all';
