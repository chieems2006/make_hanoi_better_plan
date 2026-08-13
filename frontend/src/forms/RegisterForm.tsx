import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LoadingSpinner } from '@/components/common';
import './Forms.css';

export interface RegisterFormProps {
  onSuccess?: () => void;
}

export function RegisterForm({ onSuccess }: RegisterFormProps) {
  const navigate = useNavigate();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!fullName.trim() || !email.trim() || !password.trim()) {
      setErrorMessage('Vui lòng điền đầy đủ các thông tin bắt buộc (*).');
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage('Mật khẩu xác nhận không trùng khớp.');
      return;
    }

    if (password.length < 6) {
      setErrorMessage('Mật khẩu phải có tối thiểu 6 ký tự.');
      return;
    }

    try {
      setIsLoading(true);
      await new Promise((resolve) => setTimeout(resolve, 800));

      if (onSuccess) {
        onSuccess();
      } else {
        navigate('/login');
      }
    } catch {
      setErrorMessage('Đăng ký thất bại. Vui lòng thử lại sau.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form className="hn-form-container" onSubmit={handleSubmit} noValidate>
      <div className="hn-form-header">
        <h2 className="hn-form-title">Đăng ký tài khoản</h2>
        <p className="hn-form-subtitle">Tạo tài khoản để gửi phản ánh và theo dõi tiến độ xử lý</p>
      </div>

      {errorMessage && (
        <div className="hn-form-alert hn-form-alert-error" role="alert">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
          <span>{errorMessage}</span>
        </div>
      )}

      <div className="hn-form-group">
        <label className="hn-form-label" htmlFor="reg-fullname">
          Họ và tên <span className="hn-form-label-required">*</span>
        </label>
        <input
          id="reg-fullname"
          type="text"
          className="hn-input"
          placeholder="vd: Nguyễn Văn A"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          disabled={isLoading}
          required
        />
      </div>

      <div className="hn-form-group">
        <label className="hn-form-label" htmlFor="reg-email">
          Email <span className="hn-form-label-required">*</span>
        </label>
        <input
          id="reg-email"
          type="email"
          className="hn-input"
          placeholder="vd: citizen@hanoi.gov.vn"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          disabled={isLoading}
          required
          autoComplete="email"
        />
      </div>

      <div className="hn-form-group">
        <label className="hn-form-label" htmlFor="reg-phone">
          Số điện thoại
        </label>
        <input
          id="reg-phone"
          type="tel"
          className="hn-input"
          placeholder="vd: 0912345678"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          disabled={isLoading}
        />
      </div>

      <div className="hn-form-group">
        <label className="hn-form-label" htmlFor="reg-password">
          Mật khẩu <span className="hn-form-label-required">*</span>
        </label>
        <input
          id="reg-password"
          type="password"
          className="hn-input"
          placeholder="Tối thiểu 6 ký tự"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          disabled={isLoading}
          required
        />
      </div>

      <div className="hn-form-group">
        <label className="hn-form-label" htmlFor="reg-confirm-password">
          Xác nhận mật khẩu <span className="hn-form-label-required">*</span>
        </label>
        <input
          id="reg-confirm-password"
          type="password"
          className="hn-input"
          placeholder="Nhập lại mật khẩu"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          disabled={isLoading}
          required
        />
      </div>

      <button type="submit" className="hn-btn-submit" disabled={isLoading}>
        {isLoading ? <LoadingSpinner size="sm" color="#FFFFFF" label="" /> : 'Đăng ký tài khoản'}
      </button>

      <div className="hn-form-footer">
        Đã có tài khoản?
        <Link to="/login" className="hn-form-link">
          Đăng nhập ngay
        </Link>
      </div>
    </form>
  );
}
