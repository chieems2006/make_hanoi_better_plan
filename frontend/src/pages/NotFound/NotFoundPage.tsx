import { Link } from 'react-router-dom';
import { ROUTES } from '@/constants/routes';
import '../pages.css';

export function NotFoundPage() {
  return (
    <main className="not-found-page">
      <div className="not-found-map" aria-hidden="true"><i /><i /><i /><i /></div>
      <section>
        <span className="not-found-code">404</span>
        <p className="eyebrow">Không tìm thấy trang</p>
        <h1>Đường dẫn này không nằm trên bản đồ.</h1>
        <p>Trang có thể đã được đổi địa chỉ hoặc bạn không có đường dẫn hợp lệ.</p>
        <div className="not-found-actions"><Link className="button-link button-link--primary" to={ROUTES.HOME}>Về bản đồ</Link><Link className="button-link" to={ROUTES.LOGIN}>Đăng nhập</Link></div>
      </section>
    </main>
  );
}
