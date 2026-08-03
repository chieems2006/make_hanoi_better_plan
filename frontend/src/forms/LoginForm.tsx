import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LoadingSpinner } from '@/components/common';
import './Forms.css';

export interface LoginFormProps {
  onSuccess?: () => void;
}

export function LoginForm({ onSuccess }: LoginFormProps) {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!email.trim() || !password.trim()) {
      setErrorMessage('Vui lòng nhập đầy đủ Email và Mật khẩu.');
      return;
    }

    try {
      setIsLoading(true);
      // Giả lập xử lý đăng nhập bất đồng bộ
      await new Promise((resolve) => setTimeout(resolve, 800));

      if (onSuccess) {
        onSuccess();
      } else {
        navigate('/');
      }
    } catch {
      setErrorMessage('Đăng nhập thất bại. Vui lòng kiểm tra lại thông tin.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form className="hn-form-container" onSubmit={handleSubmit} noValidate>
      <div className="hn-form-header">
        <h2 className="hn-form-title">Đăng nhập</h2>
        <p className="hn-form-subtitle">Chào mừng bạn quay trở lại với Hanoi Garden Story Map</p>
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
        <label className="hn-form-label" htmlFor="login-email">
          Email <span className="hn-form-label-required">*</span>
        </label>
        <input
          id="login-email"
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
        <label className="hn-form-label" htmlFor="login-password">
          Mật khẩu <span className="hn-form-label-required">*</span>
        </label>
        <div className="hn-input-password-wrapper">
          <input
            id="login-password"
            type={showPassword ? 'text' : 'password'}
            className="hn-input"
            placeholder="Nhập mật khẩu của bạn"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={isLoading}
            required
            autoComplete="current-password"
          />
          <button
            type="button"
            className="hn-password-toggle-btn"
            onClick={() => setShowPassword(!showPassword)}
            aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
            tabIndex={-1}
          >
            {showPassword ? (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                <line x1="1" y1="1" x2="23" y2="23" />
              </svg>
            ) : (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
            )}
          </button>
        </div>
      </div>

      <button type="submit" className="hn-btn-submit" disabled={isLoading}>
        {isLoading ? <LoadingSpinner size="sm" color="#FFFFFF" label="" /> : 'Đăng nhập'}
      </button>

      <div className="hn-form-footer">
        Chưa có tài khoản?
        <Link to="/register" className="hn-form-link">
          Đăng ký ngay
        </Link>
      </div>
    </form>
  );
}
