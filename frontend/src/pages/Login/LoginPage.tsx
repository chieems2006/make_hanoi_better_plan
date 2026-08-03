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
      // Handled via loginError state
    }
  };

  const fillAccount = (targetEmail: string) => {
    setEmail(targetEmail);
    setPassword('Password123!');
    setErrors({});
  };

  return (
    <main className="auth-page">
      <section className="auth-brand-panel" aria-label="Giới thiệu Make HN Better">
        <Link className="auth-brand" to={ROUTES.HOME} aria-label="Về bản đồ Make HN Better">
          <span className="auth-brand__mark" aria-hidden="true">HN</span>
          <span><strong>Make HN Better</strong><small>Hệ thống Phản ánh Trật tự & Đô thị Hà Nội</small></span>
        </Link>
        <div className="auth-brand-panel__content">
          <p className="eyebrow">Minh bạch - Nhanh chóng - Trách nhiệm</p>
          <h1>Theo dõi toàn bộ vòng đời của một vấn đề đô thị tại Hà Nội.</h1>
          <p>Từ lúc người dân gửi ảnh hiện trạng, quản trị viên tiếp nhận & phân công, nhân viên xử lý đến khi người dân nghiệm thu kết quả.</p>
        </div>
      </section>

      <section className="auth-form-panel" aria-labelledby="login-title">
        <div className="auth-form-card">
          <p className="eyebrow">Cổng đăng nhập hệ thống</p>
          <h2 id="login-title">Đăng nhập tài khoản</h2>

          <div className="quick-login-hints" style={{ marginBottom: '1.25rem', padding: '0.85rem', background: '#f1f5f9', borderRadius: '8px', fontSize: '0.85rem' }}>
            <strong style={{ display: 'block', marginBottom: '0.5rem', color: '#1e293b' }}>Chọn tài khoản để đăng nhập:</strong>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn-badge"
                style={{ padding: '4px 8px', borderRadius: '4px', border: '1px solid #0284c7', background: '#e0f2fe', color: '#0369a1', fontSize: '0.75rem', fontWeight: 600, cursor: 'pointer' }}
                onClick={() => fillAccount('citizen@hanoi.gov.vn')}
              >
                👤 Người dân
              </button>
              <button
                type="button"
                className="btn-badge"
                style={{ padding: '4px 8px', borderRadius: '4px', border: '1px solid #d97706', background: '#fef3c7', color: '#b45309', fontSize: '0.75rem', fontWeight: 600, cursor: 'pointer' }}
                onClick={() => fillAccount('admin@hanoi.gov.vn')}
              >
                🛡️ Quản trị viên
              </button>
              <button
                type="button"
                className="btn-badge"
                style={{ padding: '4px 8px', borderRadius: '4px', border: '1px solid #16a34a', background: '#dcfce7', color: '#15803d', fontSize: '0.75rem', fontWeight: 600, cursor: 'pointer' }}
                onClick={() => fillAccount('staff.badinh@hanoi.gov.vn')}
              >
                🛠️ Nhân viên xử lý
              </button>
            </div>
          </div>

          {registered ? (
            <div className="page-alert page-alert--success" role="status">
              Tài khoản đã được tạo thành công. Bạn có thể đăng nhập ngay.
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
              <span>Email tài khoản *</span>
              <input
                autoComplete="email"
                inputMode="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? 'login-email-error' : undefined}
                placeholder="citizen@hanoi.gov.vn"
              />
              {errors.email ? <small id="login-email-error" className="field-error">{errors.email}</small> : null}
            </label>

            <label className="field">
              <span>Mật khẩu *</span>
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

            <Button type="submit" size="large" isLoading={isLoggingIn} className="button-block">
              Đăng nhập ngay
            </Button>
          </form>

          <p className="auth-switch" style={{ marginTop: '1rem' }}>Chưa có tài khoản? <Link to={ROUTES.REGISTER}>Đăng ký người dân</Link></p>
          <Link className="back-link" to={ROUTES.HOME}>← Quay lại bản đồ công khai</Link>
        </div>
      </section>
    </main>
  );
}
