import { useMemo, useState, type FormEvent } from 'react';
import { Link, useLocation } from 'react-router-dom';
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
      <section className="auth-brand-panel" aria-label="Giới thiệu Make HN Better">
        <Link className="auth-brand" to={ROUTES.HOME} aria-label="Về bản đồ Make HN Better">
          <span className="auth-brand__mark" aria-hidden="true">HN</span>
          <span><strong>Make HN Better</strong><small>Hanoi Garden Story Map</small></span>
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
              <a href="#forgot-password">Quên mật khẩu?</a>
            </div>

            <Button type="submit" size="large" isLoading={isLoggingIn} className="button-block">
              Đăng nhập
            </Button>
          </form>

          <p className="auth-switch">Chưa có tài khoản? <Link to={ROUTES.REGISTER}>Đăng ký người dân</Link></p>
          <Link className="back-link" to={ROUTES.HOME}>← Quay lại bản đồ công khai</Link>
        </div>
      </section>
    </main>
  );
}
