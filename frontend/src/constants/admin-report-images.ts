/**
 * Admin Reports Images Mapping
 * 
 * File này chứa ánh xạ ảnh cho từng phản ánh theo mã phản ánh (report code)
 * Dễ dàng thay đổi ảnh cho từng vấn đề mà không cần chỉnh sửa logic khác
 */

export const ADMIN_REPORT_IMAGES: Record<string, string> = {
    // Định dạng: 'HN-2026-XXXXX': '/đường/dẫn/ảnh'

    // 1. Đỗ xe bịt lối đi chung trong ngõ
    'HN-2026-00101': '/sample-images/dotruocngo.webp',

    // 2. Cây che tầm nhìn tại vòng xuyến
    'HN-2026-00102': '/sample-images/caychetamnhin.jpg',

    // 3. Ô gà sạt vỡ trên đường
    'HN-2026-00103': '/sample-images/oga.jpg',

    // 4. Vỉa hè bị lấn chiếm
    'HN-2026-00104': '/sample-images/lanchiem.jpg',

    // 5. Đèn đường cao áp tắt
    'HN-2026-00105': '/sample-images/denduonghong.webp',

    // 6. Đèn giao thông bị hỏng
    'HN-2026-00106': '/sample-images/denbihong.jpg',

    // 7. Bãi rác tràn lan
    'HN-2026-00107': '/sample-images/bairac.jpg',

    // 8. Nắp hố ga mất
    'HN-2026-00108': '/sample-images/napho.webp',

    // 9. Cây che biển báo
    'HN-2026-00109': '/sample-images/chebienbao.webp',

    // 10. Gạch vỉa hè bị vỡ
    'HN-2026-00110': '/sample-images/gachviahe.webp',

    // 11. Đường Nguyễn Trãi ngập lụt
    'HN-2026-00111': '/sample-images/nguyentrairain.webp',

    // Các phản ánh khác (mặc định)
    'default': '/sample-images/nguyentrairain.webp',
};

/**
 * Lấy ảnh cho một phản ánh theo mã phản ánh
 * @param reportCode - Mã phản ánh (ví dụ: 'HN-2026-00101')
 * @returns Đường dẫn tệp ảnh
 */
export function getReportImage(reportCode: string): string {
    return ADMIN_REPORT_IMAGES[reportCode] || ADMIN_REPORT_IMAGES['default'];
}
