import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ROUTES } from '@/constants/routes';
import { useAuth } from '@/hooks/useAuth';
import './IntroPage.css';

export function IntroPage() {
  const navigate = useNavigate();
  const { user, login, logout } = useAuth();
  const [email, setEmail] = useState('');
  const [newsletterSubmitted, setNewsletterSubmitted] = useState(false);

  const handleNewsletter = (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setNewsletterSubmitted(true);
  };

  const handleActorSwitch = async (email: string, pass: string, route: string) => {
    try {
      if (user) {
        await logout();
      }
      await login({ email, password: pass });
      navigate(route);
    } catch {
      navigate(route);
    }
  };

  return (
    <div className="forest-template-wrapper">
      {/* Top Banner Bar */}
      <div className="template-top-bar">
        <span>HANOI GARDEN STORY MAP — International Urban Governance Platform</span>
      </div>

      {/* Main White Card Container */}
      <div className="forest-card-container">
        
        {/* Navigation Header */}
        <header className="forest-header">
          <Link to={ROUTES.HOME} className="forest-brand">
            <svg className="brand-leaf-icon" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2C6.48 2 2 6.48 2 12c0 3.66 1.98 6.86 4.93 8.58C6.38 18.57 6 16.35 6 14c0-4.42 3.58-8 8-8 2.35 0 4.57.38 6.58.93C18.86 3.98 15.66 2 12 2z"/>
              <path d="M14 8c-3.31 0-6 2.69-6 6 0 1.77.38 3.44 1.05 4.95C10.56 19.62 12.23 20 14 20c4.42 0 8-3.58 8-8 0-1.77-.38-3.44-1.05-4.95C19.44 8.38 17.77 8 14 8z" opacity="0.7"/>
            </svg>
            <div className="brand-text">
              <strong>HANOI GUARD</strong>
              <small>MAKE HN BETTER</small>
            </div>
          </Link>

          <nav className="forest-nav" aria-label="Điều hướng">
            <Link to={ROUTES.HOME} className="forest-nav-link active">Bản Đồ</Link>
            <a href="#about" className="forest-nav-link">Giới Thiệu</a>
            <a href="#actors" className="forest-nav-link">3 Actor</a>
            <a href="#process" className="forest-nav-link">Quy Trình</a>
            <a href="#features" className="forest-nav-link">Tính Năng</a>
          </nav>

          <div className="forest-header-right">
            <a href="#contact" className="forest-support-pill">
              <span className="dots-icon">•••</span> Hỗ trợ 24/7
            </a>

            {user ? (
              <div className="forest-user-badge">
                <span className="user-icon">👤</span>
                <span className="user-name">
                  {user.role === 'ADMIN' ? 'Admin' : user.role === 'STAFF' ? 'Cán bộ' : 'Dân'}: {user.fullName}
                </span>
                <button
                  type="button"
                  onClick={logout}
                  className="forest-logout-btn"
                  title="Đăng xuất"
                >
                  🚪
                </button>
              </div>
            ) : (
              <Link to={`${ROUTES.LOGIN}?returnUrl=${encodeURIComponent(ROUTES.INTRO)}`} className="forest-login-pill">
                <span className="user-icon">👤</span> Đăng nhập
              </Link>
            )}
          </div>
        </header>

        {/* Hero Section with Leaf-Masked Image */}
        <section className="forest-hero" id="about">
          {/* Floating Line-Art Leaf Graphics */}
          <div className="botanical-art botanical-art--top-left" aria-hidden="true">
            <svg viewBox="0 0 120 120" fill="none" stroke="#2d5240" strokeWidth="1.2">
              <path d="M20 100 C 40 40, 80 20, 100 10 M 40 70 C 60 50, 80 40, 90 35 M 30 85 C 50 65, 70 55, 80 50" />
              <path d="M10 90 C 30 70, 60 60, 85 55 M 25 95 C 45 80, 75 75, 95 70" />
            </svg>
          </div>

          <div className="botanical-art botanical-art--bottom-right" aria-hidden="true">
            <svg viewBox="0 0 140 140" fill="none" stroke="#2d5240" strokeWidth="1.2">
              <circle cx="70" cy="70" r="25" />
              <path d="M70 15 C 70 45, 70 45, 70 45 M 70 95 C 70 125, 70 125, 70 125 M 15 70 C 45 70, 45 70, 45 70 M 95 70 C 125 70, 125 70, 125 70" />
              <path d="M30 30 L52 52 M88 88 L110 110 M110 30 L88 52 M52 88 L30 110" />
            </svg>
          </div>

          {/* Floating Small Leaf Accents */}
          <span className="floating-leaf-dot leaf-dot--1" aria-hidden="true" />
          <span className="floating-leaf-dot leaf-dot--2" aria-hidden="true" />
          <span className="floating-leaf-dot leaf-dot--3" aria-hidden="true" />

          {/* Left Column: Leaf-shaped Photo */}
          <div className="forest-hero-visual">
            <div className="leaf-mask-wrapper">
              <svg className="leaf-mask-svg" viewBox="0 0 520 540" xmlns="http://www.w3.org/2000/svg">
                <defs>
                  <clipPath id="forest-leaf-clip">
                    <path d="M 140 500 C 50 430 10 310 20 190 C 35 85 130 10 260 145 C 370 20 480 70 495 200 C 510 340 410 460 260 515 C 190 540 155 530 140 500 Z" />
                  </clipPath>
                </defs>

                {/* Background Shadow / Outline */}
                <path
                  d="M 140 500 C 50 430 10 310 20 190 C 35 85 130 10 260 145 C 370 20 480 70 495 200 C 510 340 410 460 260 515 C 190 540 155 530 140 500 Z"
                  fill="#e2ece6"
                  transform="translate(-8, 8)"
                />

                {/* Hero Image Masked inside Leaf */}
                <image
                  href="https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&w=1000&q=80"
                  x="0"
                  y="0"
                  width="520"
                  height="540"
                  preserveAspectRatio="xMidYMid slice"
                  clipPath="url(#forest-leaf-clip)"
                />
              </svg>
            </div>
          </div>

          {/* Right Column: Hero Display Text & Action Pills */}
          <div className="forest-hero-text">
            <p className="forest-eyebrow">DISCOVER THE HANOI STORY MAP</p>
            <h1 className="forest-title">
              MAKE HN <br />
              <span className="forest-title-highlight">BETTER</span>
            </h1>

            <p className="forest-subtitle">
              Chung Tay Xây Dựng &amp; Bảo Vệ Môi Trường, Hạ Tầng Đô Thị Thủ Đô
            </p>

            <p className="forest-description">
              Hệ thống Hanoi Garden Story Map hỗ trợ kết nối trực tiếp Người dân, Quản trị viên và Cán bộ hiện trường. Giúp phản ánh sự cố đô thị nhanh chóng, minh bạch tiến độ và cam kết thời gian xử lý SLA theo từng Phường.
            </p>

            <div className="forest-actions">
              <Link to={ROUTES.HOME} className="btn-forest-primary">
                BẢN ĐỒ NGAY
              </Link>
              <Link to={ROUTES.CREATE_REPORT} className="btn-forest-secondary">
                GỬI PHẢN ÁNH
              </Link>
            </div>

            {/* Side Navigation Arrows (Matching Template) */}
            <div className="forest-slider-arrows" aria-hidden="true">
              <button type="button" className="arrow-btn">▲</button>
              <button type="button" className="arrow-btn">▼</button>
            </div>
          </div>
        </section>

        {/* How It Works Dark Sage Bottom Bar */}
        <section className="forest-how-it-works-bar">
          <div className="bar-left">
            <button type="button" className="share-circle-btn" title="Chia sẻ dự án">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
                <path d="M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.54.5 1.25.81 2.04.81 1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3c0 .24.04.47.09.7L8.04 9.81C7.5 9.31 6.79 9 6 9c-1.66 0-3 1.34-3 3s1.34 3 3 3c.79 0 1.5-.31 2.04-.81l7.12 4.16c-.05.21-.08.43-.08.65 0 1.61 1.31 2.92 2.92 2.92 1.61 0 2.92-1.31 2.92-2.92s-1.31-2.92-2.92-2.92z"/>
              </svg>
            </button>
          </div>

          <div className="bar-center">
            <h3>QUY TRÌNH HOẠT ĐỘNG KHÉP KÍN?</h3>
            <p>
              Tiếp nhận ảnh GPS hiện trường → Triage phân công SLA tự động → Cán bộ thi công check-in → Nghiệm thu minh bạch.
            </p>
          </div>

          <div className="bar-right">
            <div className="forest-social-links">
              <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" className="social-pill">f</a>
              <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="social-pill">📸</a>
              <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="social-pill">🐦</a>
              <a href="https://youtube.com" target="_blank" rel="noopener noreferrer" className="social-pill">▶</a>
            </div>
          </div>
        </section>

        {/* 3 Actor Quick Login Section */}
        <section className="forest-actors-section" id="actors">
          <div className="section-header-center">
            <span className="section-pill">3 ACTOR ACCOUNTS</span>
            <h2>Hệ Thống Phân Quyền 3 Vai Trò Tác Nghiệp</h2>
            <p>Trải nghiệm đầy đủ quy trình từ báo cáo sự cố đến điều phối và nghiệm thu hiện trường</p>
          </div>

          <div className="actors-grid">
            {/* Actor 1: Citizen */}
            <article className="forest-actor-card">
              <div className="card-top">
                <span className="actor-type-badge badge--citizen">👤 NGUỜI DÂN</span>
                <h3>Báo Cáo &amp; Đồng Quan Điểm</h3>
              </div>
              <p className="card-desc">
                Chụp ảnh sự cố, ghim vị trí GPS, theo dõi tiến độ xử lý và thả tim đồng quan điểm để thúc đẩy ưu tiên.
              </p>
              <div className="account-box-forest">
                <div><small>Email:</small> <strong>nguoidan@gmail.com</strong></div>
                <div><small>Mật khẩu:</small> <strong>user123</strong></div>
              </div>
              <button
                type="button"
                onClick={() => handleActorSwitch('nguoidan@gmail.com', 'user123', ROUTES.HOME)}
                className="btn-actor-action btn-actor--citizen"
              >
                Vào Vai Người Dân →
              </button>
            </article>

            {/* Actor 2: Admin */}
            <article className="forest-actor-card">
              <div className="card-top">
                <span className="actor-type-badge badge--admin">🏛️ QUẢN TRỊ VIÊN</span>
                <h3>Triage &amp; Điều Phối Đô Thị</h3>
              </div>
              <p className="card-desc">
                Tiếp nhận phản ánh, phân cấp mức ưu tiên SLA, điều động cán bộ chuyên trách và quản lý nhật ký Audit Log.
              </p>
              <div className="account-box-forest">
                <div><small>Email:</small> <strong>admin@hanoi.gov.vn</strong></div>
                <div><small>Mật khẩu:</small> <strong>admin123</strong></div>
              </div>
              <button
                type="button"
                onClick={() => handleActorSwitch('admin@hanoi.gov.vn', 'admin123', ROUTES.ADMIN_REPORTS)}
                className="btn-actor-action btn-actor--admin"
              >
                Vào Portal Admin →
              </button>
            </article>

            {/* Actor 3: Staff */}
            <article className="forest-actor-card">
              <div className="card-top">
                <span className="actor-type-badge badge--staff">👷 CÁN BỘ HIỆN TRƯỜNG</span>
                <h3>Thi Công &amp; Check-in GPS</h3>
              </div>
              <p className="card-desc">
                Nhận lệnh điều động, xác minh vị trí GPS tại hiện trường, cập nhật % tiến độ và chụp ảnh nghiệm thu hoàn thành.
              </p>
              <div className="account-box-forest">
                <div><small>Email:</small> <strong>canbo@hanoi.gov.vn</strong></div>
                <div><small>Mật khẩu:</small> <strong>staff123</strong></div>
              </div>
              <button
                type="button"
                onClick={() => handleActorSwitch('canbo@hanoi.gov.vn', 'staff123', ROUTES.STAFF_TASKS)}
                className="btn-actor-action btn-actor--staff"
              >
                Vào Portal Cán Bộ →
              </button>
            </article>
          </div>
        </section>

        {/* Feature Highlights Section */}
        <section className="forest-features-section" id="features">
          <div className="section-header-center">
            <span className="section-pill">TÍNH NĂNG ĐỘT PHÁ</span>
            <h2>4 Trụ Cột Nâng Tầm Đô Thị Hà Nội</h2>
          </div>

          <div className="forest-features-grid">
            <article className="forest-feature-box">
              <div className="icon-circle">🗺️</div>
              <h3>Story Map Trực Quan</h3>
              <p>Hiển thị bong bóng Marker màu sắc đại diện cho 6 danh mục vấn đề đô thị, hỗ trợ Gom Cụm Cluster tự động.</p>
            </article>

            <article className="forest-feature-box">
              <div className="icon-circle">📋</div>
              <h3>Story Sheet Đa Tầng</h3>
              <p>Trượt chi tiết mượt mà từ dưới lên không rời khỏi bản đồ. Tích hợp 4 tab: Tổng quan, Tiến độ, Ảnh, Trao đổi.</p>
            </article>

            <article className="forest-feature-box">
              <div className="icon-circle">🙋</div>
              <h3>Cộng Đồng Đồng Quan Điểm</h3>
              <p>Nút "Tôi cũng gặp vấn đề này" giúp xác nhận điểm nóng, tự động nâng kích thước Marker và mức ưu tiên xử lý.</p>
            </article>

            <article className="forest-feature-box">
              <div className="icon-circle">⏱️</div>
              <h3>Minh Bạch SLA &amp; Audit Log</h3>
              <p>Theo dõi lịch sử cập nhật 6 trạng thái kèm ảnh đối chiếu trước/sau và lưu vết Audit Log công khai.</p>
            </article>
          </div>
        </section>

        {/* Process Steps Section */}
        <section className="forest-process-section" id="process">
          <div className="section-header-center">
            <span className="section-pill">QUY TRÌNH XỬ LÝ</span>
            <h2>4 Bước Xử Lý Phản Ánh Chuẩn Hóa</h2>
          </div>

          <div className="forest-process-steps">
            <div className="process-card-item">
              <span className="step-badge">01</span>
              <h4>Ghim Vị Trí &amp; Chụp Ảnh</h4>
              <p>Người dân dùng GPS hoặc chọn vị trí trên bản đồ, chụp ảnh minh chứng và chọn loại sự cố.</p>
            </div>

            <div className="process-card-item">
              <span className="step-badge">02</span>
              <h4>Triage &amp; Thiết Lập SLA</h4>
              <p>Admin phê duyệt, gán mức ưu tiên khẩn cấp và giao đơn vị chuyên trách phụ trách.</p>
            </div>

            <div className="process-card-item">
              <span className="step-badge">03</span>
              <h4>Check-in &amp; Thi Công</h4>
              <p>Cán bộ hiện trường check-in định vị GPS, thi công xử lý và tải ảnh nghiệm thu thực tế.</p>
            </div>

            <div className="process-card-item">
              <span className="step-badge">04</span>
              <h4>Nghiệm Thu &amp; Công Khai</h4>
              <p>Cập nhật trạng thái hoàn thành công khai trên Story Sheet để cộng đồng cùng đánh giá.</p>
            </div>
          </div>
        </section>

        {/* Newsletter Floating Box */}
        <section className="forest-newsletter-section">
          <div className="newsletter-card-inner">
            <div className="newsletter-text">
              <h3>Đăng ký nhận bản tin &amp; thông báo đô thị</h3>
              <p>Subscribe to updates and get instant notifications on city infrastructure reports!</p>
            </div>

            {newsletterSubmitted ? (
              <div className="newsletter-success-tag">
                ✓ Cảm ơn bạn! Đã nhận email {email}.
              </div>
            ) : (
              <form className="newsletter-input-group" onSubmit={handleNewsletter}>
                <input
                  type="email"
                  placeholder="NHẬP EMAIL CỦA BẠN..."
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
                <button type="submit" className="newsletter-btn">GỬI NGAY</button>
              </form>
            )}
          </div>
        </section>

        {/* Dark Forest Footer */}
        <footer className="forest-footer" id="contact">
          <div className="footer-brand-col">
            <strong>HANOI GUARD</strong>
            <p>© 2026 HANOI GUARD — Make Ha Noi Better Platform v3.0</p>
          </div>

          <div className="footer-links-col">
            <a href="https://facebook.com" target="_blank" rel="noopener noreferrer">Facebook /makehnbetter</a>
            <a href="https://instagram.com" target="_blank" rel="noopener noreferrer">Instagram @makehnbetter</a>
            <a href="https://twitter.com" target="_blank" rel="noopener noreferrer">Twitter @makehnbetter</a>
          </div>
        </footer>

      </div>
    </div>
  );
}
