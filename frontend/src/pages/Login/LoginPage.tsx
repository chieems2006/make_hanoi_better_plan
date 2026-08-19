import { useMemo, useState, type FormEvent } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LogoMark } from '@/components/common/LogoMark';
import { Button } from '@/components/ui/Button';
import { ROUTES } from '@/constants/routes';
import { useAuth } from '@/hooks/useAuth';
import { getErrorMessage } from '@/utils/error';
import '../pages.css';

interface LoginErrors {
  email?: string;
  password?: string;
}

export function LoginPage() {
  const location = useLocation();
  const { login, isLoggingIn, loginError } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<LoginErrors>({});

  // Forgot password modal state
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotStep, setForgotStep] = useState<'email' | 'otp' | 'success'>('email');
  const [otpCode, setOtpCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [forgotMessage, setForgotMessage] = useState('');
  const [forgotError, setForgotError] = useState('');

  const registered = Boolean(
    location.state && typeof location.state === 'object' && 'registrationSuccess' in location.state,
  );

  const serverMessage = useMemo(
    () => (loginError ? getErrorMessage(loginError) : null),
    [loginError],
  );

  const validate = (): LoginErrors => {
    const next: LoginErrors = {};
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) next.email = 'Nhập email hợp lệ.';
    if (!password) next.password = 'Nhập mật khẩu.';
    return next;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    try {
      await login({ email: email.trim().toLowerCase(), password });
    } catch {
      // Lỗi được ánh xạ từ useAuth/loginError để không lộ chi tiết xác thực.
    }
  };

  return (
    <main className="auth-page">
      <section className="auth-brand-panel" aria-label="Giới thiệu HANOI GUARD">
        <Link className="auth-brand" to={ROUTES.HOME} aria-label="Về bản đồ HANOI GUARD">
          <LogoMark />
          <span><strong>HANOI GUARD</strong><small>Make Ha Noi Better</small></span>
        </Link>
        <div className="auth-brand-panel__content">
          <p className="eyebrow">Bản đồ phản ánh đô thị</p>
          <h1>Theo dõi một vấn đề từ lúc ghi nhận đến khi được xác nhận hoàn thành.</h1>
          <p>Bản đồ sáng, Bubble dữ liệu và Story Sheet giúp bạn xem tiến độ mà không rời khỏi khu vực đang quan tâm.</p>
        </div>
        <div className="auth-mini-map" aria-hidden="true">
          <i /><i /><i /><i /><i />
        </div>
      </section>

      <section className="auth-form-panel" aria-labelledby="login-title">
        <div className="auth-form-card">
          <p className="eyebrow">Chào mừng trở lại</p>
          <h2 id="login-title">Đăng nhập</h2>
          <p className="muted">Dùng tài khoản người dân, nhân viên hoặc quản trị viên.</p>

          {/* Quick Select Demo Account */}
          <div className="quick-actor-chips" style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', marginBottom: '1.25rem', padding: '0.75rem', background: '#F8FAF9', borderRadius: '0.6rem', border: '1px dashed #CBD5E1' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#475569' }}>💡 Nhấp để điền nhanh tài khoản 3 Actor:</span>
            <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={() => { setEmail('nguoidan@gmail.com'); setPassword('user123'); setErrors({}); }}
                style={{ padding: '0.3rem 0.6rem', fontSize: '0.75rem', borderRadius: '0.3rem', border: '1px solid #10B981', background: '#ECFDF5', color: '#047857', fontWeight: 700, cursor: 'pointer' }}
              >
                👤 Người Dân
              </button>
              <button
                type="button"
                onClick={() => { setEmail('admin@hanoi.gov.vn'); setPassword('admin123'); setErrors({}); }}
                style={{ padding: '0.3rem 0.6rem', fontSize: '0.75rem', borderRadius: '0.3rem', border: '1px solid #3B82F6', background: '#EFF6FF', color: '#1D4ED8', fontWeight: 700, cursor: 'pointer' }}
              >
                🏛️ Quản Trị Viên
              </button>
              <button
                type="button"
                onClick={() => { setEmail('canbo@hanoi.gov.vn'); setPassword('staff123'); setErrors({}); }}
                style={{ padding: '0.3rem 0.6rem', fontSize: '0.75rem', borderRadius: '0.3rem', border: '1px solid #F59E0B', background: '#FFFBEB', color: '#B45309', fontWeight: 700, cursor: 'pointer' }}
              >
                👷 Cán Bộ Hiện Trường
              </button>
            </div>
          </div>

          {registered ? (
            <div className="page-alert page-alert--success" role="status">
              Tài khoản đã được tạo. Bạn có thể đăng nhập ngay.
            </div>
          ) : null}
          {serverMessage ? (
            <div className="page-alert page-alert--error" role="alert">
              {serverMessage === 'Request failed with status code 401'
                ? 'Thông tin đăng nhập không hợp lệ.'
                : serverMessage}
            </div>
          ) : null}

          <form className="page-form" onSubmit={handleSubmit} noValidate>
            <label className="field">
              <span>Email</span>
              <input
                autoComplete="email"
                inputMode="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? 'login-email-error' : undefined}
                placeholder="ban@example.com"
              />
              {errors.email ? <small id="login-email-error" className="field-error">{errors.email}</small> : null}
            </label>

            <label className="field">
              <span>Mật khẩu</span>
              <span className="password-field">
                <input
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={errors.password ? 'login-password-error' : undefined}
                  placeholder="Nhập mật khẩu"
                />
                <button type="button" onClick={() => setShowPassword((value) => !value)}>
                  {showPassword ? 'Ẩn' : 'Hiện'}
                </button>
              </span>
              {errors.password ? <small id="login-password-error" className="field-error">{errors.password}</small> : null}
            </label>

            <div className="form-row form-row--between">
              <label className="check-field"><input type="checkbox" /> <span>Ghi nhớ email trên thiết bị này</span></label>
              <button type="button" className="forgot-btn" onClick={() => setShowForgotModal(true)}>Quên mật khẩu?</button>
            </div>

            <Button type="submit" size="large" isLoading={isLoggingIn} className="button-block">
              Đăng nhập
            </Button>
          </form>

          <p className="auth-switch">Chưa có tài khoản? <Link to={ROUTES.REGISTER}>Đăng ký người dân</Link></p>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.75rem', gap: '0.5rem', flexWrap: 'wrap' }}>
            <Link className="back-link" to={ROUTES.HOME} style={{ margin: 0 }}>← Quay lại bản đồ công khai</Link>
            <Link to={ROUTES.INTRO} style={{ fontSize: '0.82rem', fontWeight: 700, color: '#059669', textDecoration: 'none' }}>🌿 Trang giới thiệu →</Link>
          </div>
        </div>
      </section>

      {/* Forgot Password Modal */}
      {showForgotModal ? (
        <div className="modal-backdrop" onClick={() => setShowForgotModal(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <header className="modal-header">
              <h3>Khôi phục mật khẩu</h3>
              <button type="button" className="close-btn" onClick={() => setShowForgotModal(false)}>✕</button>
            </header>

            <div className="modal-body">
              {forgotStep === 'email' && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!/^\S+@\S+\.\S+$/.test(forgotEmail.trim())) {
                      setForgotError('Vui lòng nhập địa chỉ email hợp lệ.');
                      return;
                    }
                    setForgotError('');
                    setForgotStep('otp');
                    setForgotMessage(`Mã xác thực khôi phục đã được gửi tới email ${forgotEmail.trim()}. (Mã thử nghiệm: 123456)`);
                  }}
                  className="page-form"
                >
                  <p className="muted-text">
                    Nhập email đã đăng ký. Hệ thống sẽ gửi mã OTP khôi phục mật khẩu.
                  </p>
                  {forgotError ? <div className="page-alert page-alert--error">{forgotError}</div> : null}
                  <label className="field">
                    <span>Email đăng ký</span>
                    <input
                      type="email"
                      value={forgotEmail}
                      onChange={(e) => setForgotEmail(e.target.value)}
                      placeholder="ban@example.com"
                      required
                    />
                  </label>
                  <Button type="submit" className="button-block">Tiếp tục →</Button>
                </form>
              )}

              {forgotStep === 'otp' && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (otpCode.trim() !== '123456' && otpCode.trim().length !== 6) {
                      setForgotError('Mã OTP không đúng. Sử dụng mã 123456 để thử nghiệm.');
                      return;
                    }
                    if (newPassword.length < 6) {
                      setForgotError('Mật khẩu mới phải có ít nhất 6 ký tự.');
                      return;
                    }
                    setForgotError('');
                    setForgotStep('success');
                  }}
                  className="page-form"
                >
                  {forgotMessage ? <div className="page-alert page-alert--info">{forgotMessage}</div> : null}
                  {forgotError ? <div className="page-alert page-alert--error">{forgotError}</div> : null}

                  <label className="field">
                    <span>Mã OTP (6 chữ số)</span>
                    <input
                      type="text"
                      maxLength={6}
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value)}
                      placeholder="123456"
                      required
                    />
                  </label>

                  <label className="field">
                    <span>Mật khẩu mới</span>
                    <input
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Nhập mật khẩu mới"
                      required
                    />
                  </label>

                  <Button type="submit" className="button-block">Cập nhật mật khẩu</Button>
                </form>
              )}

              {forgotStep === 'success' && (
                <div className="success-dialog">
                  <div className="success-icon">✓</div>
                  <h4>Đổi mật khẩu thành công!</h4>
                  <p>Mật khẩu của bạn đã được cập nhật. Bạn có thể dùng mật khẩu mới để đăng nhập ngay bây giờ.</p>
                  <Button
                    onClick={() => {
                      setShowForgotModal(false);
                      setForgotStep('email');
                      setEmail(forgotEmail);
                      setForgotEmail('');
                      setOtpCode('');
                      setNewPassword('');
                    }}
                    className="button-block"
                  >
                    Đăng nhập ngay
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </main>
  );
}
