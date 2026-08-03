import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LoadingSpinner } from '@/components/common';
import './Forms.css';

export interface ReportFormProps {
  onSuccess?: () => void;
}

const CATEGORIES = [
  { id: 'INFRASTRUCTURE', label: 'Hạ tầng' },
  { id: 'WASTE', label: 'Rác thải' },
  { id: 'GREENERY', label: 'Cây xanh' },
  { id: 'TRAFFIC', label: 'Giao thông' },
  { id: 'ORDER', label: 'Trật tự đô thị' },
];

export function ReportForm({ onSuccess }: ReportFormProps) {
  const navigate = useNavigate();
  const [category, setCategory] = useState('INFRASTRUCTURE');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [address, setAddress] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccessMessage, setIsSuccessMessage] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!title.trim() || !description.trim()) {
      setErrorMessage('Vui lòng điền Tiêu đề và Mô tả chi tiết phản ánh.');
      return;
    }

    try {
      setIsLoading(true);
      await new Promise((resolve) => setTimeout(resolve, 1000));
      setIsSuccessMessage(true);

      setTimeout(() => {
        if (onSuccess) {
          onSuccess();
        } else {
          navigate('/my-reports');
        }
      }, 1200);
    } catch {
      setErrorMessage('Không thể gửi phản ánh. Vui lòng thử lại sau.');
      setIsLoading(false);
    }
  };

  return (
    <form className="hn-form-container" onSubmit={handleSubmit} noValidate style={{ maxWidth: '600px' }}>
      <div className="hn-form-header">
        <h2 className="hn-form-title">Tạo phản ánh mới</h2>
        <p className="hn-form-subtitle">Gửi thông tin sự cố đô thị để cơ quan chức năng tiếp nhận và xử lý</p>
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

      {isSuccessMessage && (
        <div className="hn-form-alert hn-form-alert-success" role="status">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="20 6 9 17 4 12" />
          </svg>
          <span>Đã gửi phản ánh thành công! Đang chuyển hướng...</span>
        </div>
      )}

      <div className="hn-form-group">
        <label className="hn-form-label">
          Phân loại sự cố <span className="hn-form-label-required">*</span>
        </label>
        <div className="hn-category-grid">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              className={`hn-category-card ${category === cat.id ? 'selected' : ''}`}
              onClick={() => setCategory(cat.id)}
              disabled={isLoading}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      <div className="hn-form-group">
        <label className="hn-form-label" htmlFor="report-title">
          Tiêu đề phản ánh <span className="hn-form-label-required">*</span>
        </label>
        <input
          id="report-title"
          type="text"
          className="hn-input"
          placeholder="vd: Hố ga mất nắp gây nguy hiểm tại đường Hoàn Kiếm"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          disabled={isLoading}
          required
        />
      </div>

      <div className="hn-form-group">
        <label className="hn-form-label" htmlFor="report-address">
          Địa điểm / Số nhà
        </label>
        <input
          id="report-address"
          type="text"
          className="hn-input"
          placeholder="vd: Trước số 45 Phố Tràng Tien, Hoàn Kiếm, Hà Nội"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          disabled={isLoading}
        />
      </div>

      <div className="hn-form-group">
        <label className="hn-form-label" htmlFor="report-description">
          Mô tả chi tiết <span className="hn-form-label-required">*</span>
        </label>
        <textarea
          id="report-description"
          className="hn-textarea"
          placeholder="Mô tả cụ thể thực trạng sự cố, mức độ ảnh hưởng..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          disabled={isLoading}
          required
        />
      </div>

      <div style={{ display: 'flex', gap: '12px' }}>
        <button
          type="button"
          className="hn-btn-secondary"
          onClick={() => navigate(-1)}
          disabled={isLoading}
        >
          Hủy bỏ
        </button>
        <button type="submit" className="hn-btn-submit" disabled={isLoading}>
          {isLoading ? <LoadingSpinner size="sm" color="#FFFFFF" label="" /> : 'Gửi phản ánh'}
        </button>
      </div>
    </form>
  );
}
