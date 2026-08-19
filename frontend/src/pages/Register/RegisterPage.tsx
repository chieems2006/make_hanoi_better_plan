import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogoMark } from '@/components/common/LogoMark';
import { Button } from '@/components/ui/Button';
import { PASSWORD_VALIDATION } from '@/constants/validation.constants';
import { ROUTES } from '@/constants/routes';
import { authService } from '@/services/auth.service';
import '../pages.css';

interface RegisterPayload {
  fullName: string;
  email: string;
  phone?: string;
  password: string;
  consentAccepted: boolean;
}

type AuthServiceWithRegister = typeof authService & {
  register?: (payload: RegisterPayload) => Promise<unknown>;
};

interface RegisterFormState extends RegisterPayload {
  confirmPassword: string;
}

const initialForm: RegisterFormState = {
  fullName: '',
  email: '',
  phone: '',
  password: '',
  confirmPassword: '',
  consentAccepted: false,
};

export function RegisterPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const update = <K extends keyof RegisterFormState>(key: K, value: RegisterFormState[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: '' }));
  };

  const validate = () => {
    const next: Record<string, string> = {};
    if (form.fullName.trim().length < 2) next.fullName = 'Nhập họ và tên.';
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) next.email = 'Nhập email hợp lệ.';
    if (form.phone && !/^[0-9+\s.-]{8,15}$/.test(form.phone)) next.phone = 'Số điện thoại chưa hợp lệ.';
    if (form.password.length < PASSWORD_VALIDATION.minLength) {
      next.password = `Mật khẩu cần ít nhất ${PASSWORD_VALIDATION.minLength} ký tự.`;
    }
    if (form.password !== form.confirmPassword) next.confirmPassword = 'Mật khẩu xác nhận không khớp.';
    if (!form.consentAccepted) next.consentAccepted = 'Bạn cần đồng ý điều khoản và quyền riêng tư.';
    return next;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors = validate();
    setErrors(nextErrors);
    setSubmitError(null);
    if (Object.keys(nextErrors).length > 0) return;

    const register = (authService as AuthServiceWithRegister).register;
    if (!register) {
      setSubmitError('Chưa có authService.register. Bổ sung service gọi POST /auth/register trước khi tích hợp backend.');
      return;
    }

    setIsSubmitting(true);
    try {
      await register({
        fullName: form.fullName.trim(),
        email: form.email.trim().toLowerCase(),
        phone: (form.phone ?? '').trim() || undefined,
        password: form.password,
        consentAccepted: form.consentAccepted,
      });
      navigate(ROUTES.LOGIN, { replace: true, state: { registrationSuccess: true } });
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : 'Không thể đăng ký. Vui lòng thử lại.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="auth-page auth-page--register">
      <section className="auth-brand-panel" aria-label="Giới thiệu đăng ký HANOI GUARD">
        <Link className="auth-brand" to={ROUTES.HOME}>
          <LogoMark />
          <span><strong>HANOI GUARD</strong><small>Make Ha Noi Better</small></span>
        </Link>

        <div className="auth-brand-panel__content">
          <p className="eyebrow">Tài khoản người dân</p>
          <h1>Gửi phản ánh có vị trí, ảnh và mã theo dõi rõ ràng.</h1>
          <ul className="feature-list">
            <li>Theo dõi phản ánh đã tạo và đang quan tâm.</li>
            <li>Đồng quan điểm với vấn đề đã tồn tại.</li>
            <li>Xác nhận kết quả hoặc yêu cầu xử lý lại.</li>
          </ul>
        </div>

        <div className="citizen-pledge-box" style={{ marginTop: 'auto', background: 'rgba(255, 255, 255, 0.08)', border: '1px solid rgba(255, 255, 255, 0.15)', borderRadius: '0.85rem', padding: '1rem 1.1rem', display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
          <span style={{ fontSize: '1.4rem' }}>🛡️</span>
          <div>
            <strong style={{ display: 'block', fontSize: '0.85rem', color: '#ffffff', marginBottom: '0.15rem' }}>Cam kết bảo mật &amp; Minh bạch</strong>
            <small style={{ fontSize: '0.75rem', color: 'rgba(255, 255, 255, 0.75)', lineHeight: 1.4, display: 'block' }}>Thông tin phản ánh được mã hóa và đồng bộ trực tiếp tới cơ quan quản lý chuyên trách.</small>
          </div>
        </div>
      </section>

      <section className="auth-form-panel" aria-labelledby="register-title">
        <div className="auth-form-card auth-form-card--wide">
          <p className="eyebrow">Tạo tài khoản</p>
          <h2 id="register-title">Đăng ký người dân</h2>
          <p className="muted">Vai trò được tạo mặc định là CITIZEN. Giao diện không cho tự chọn vai trò nhạy cảm.</p>

          {submitError ? <div className="page-alert page-alert--error" role="alert">{submitError}</div> : null}

          <form className="page-form" onSubmit={handleSubmit} noValidate>
            <div className="form-grid form-grid--two">
              <label className="field">
                <span>Họ và tên *</span>
                <input value={form.fullName} onChange={(e) => update('fullName', e.target.value)} autoComplete="name" />
                {errors.fullName ? <small className="field-error">{errors.fullName}</small> : null}
              </label>
              <label className="field">
                <span>Số điện thoại</span>
                <input value={form.phone} onChange={(e) => update('phone', e.target.value)} autoComplete="tel" inputMode="tel" />
                {errors.phone ? <small className="field-error">{errors.phone}</small> : null}
              </label>
            </div>

            <label className="field">
              <span>Email *</span>
              <input value={form.email} onChange={(e) => update('email', e.target.value)} autoComplete="email" inputMode="email" />
              {errors.email ? <small className="field-error">{errors.email}</small> : null}
            </label>

            <div className="form-grid form-grid--two">
              <label className="field">
                <span>Mật khẩu *</span>
                <input type="password" value={form.password} onChange={(e) => update('password', e.target.value)} autoComplete="new-password" />
                {errors.password ? <small className="field-error">{errors.password}</small> : <small>Tối thiểu {PASSWORD_VALIDATION.minLength} ký tự.</small>}
              </label>
              <label className="field">
                <span>Xác nhận mật khẩu *</span>
                <input type="password" value={form.confirmPassword} onChange={(e) => update('confirmPassword', e.target.value)} autoComplete="new-password" />
                {errors.confirmPassword ? <small className="field-error">{errors.confirmPassword}</small> : null}
              </label>
            </div>

            <label className="check-field check-field--boxed">
              <input type="checkbox" checked={form.consentAccepted} onChange={(e) => update('consentAccepted', e.target.checked)} />
              <span>Tôi đồng ý điều khoản sử dụng và chính sách quyền riêng tư; tôi hiểu ảnh phản ánh không nên chứa thông tin cá nhân không cần thiết.</span>
            </label>
            {errors.consentAccepted ? <small className="field-error">{errors.consentAccepted}</small> : null}

            <Button type="submit" size="large" isLoading={isSubmitting} className="button-block">Tạo tài khoản</Button>
          </form>

          <p className="auth-switch">Đã có tài khoản? <Link to={ROUTES.LOGIN}>Đăng nhập</Link></p>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.75rem', gap: '0.5rem', flexWrap: 'wrap' }}>
            <Link className="back-link" to={ROUTES.HOME} style={{ margin: 0 }}>← Quay lại bản đồ công khai</Link>
            <Link to={ROUTES.INTRO} style={{ fontSize: '0.82rem', fontWeight: 700, color: '#059669', textDecoration: 'none' }}>🌿 Trang giới thiệu →</Link>
          </div>
        </div>
      </section>
    </main>
  );
}
