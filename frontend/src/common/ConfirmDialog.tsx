import React, { useEffect, useRef, useState, useId, useCallback } from 'react';
import ReactDOM from 'react-dom';
import './ConfirmDialog.css';

export type ConfirmDialogVariant = 'primary' | 'danger' | 'warning';

export interface ConfirmDialogProps {
  isOpen: boolean;
  title: string;
  description: string | React.ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: ConfirmDialogVariant;
  isLoading?: boolean;
  onConfirm: () => void | Promise<void>;
  onClose: () => void;
  /** Thêm thuộc tính hỗ trợ test automation / accessibility */
  testId?: string;
}

export function ConfirmDialog({
  isOpen,
  title,
  description,
  confirmLabel = 'Xác nhận',
  cancelLabel = 'Hủy',
  variant = 'primary',
  isLoading = false,
  onConfirm,
  onClose,
  testId = 'confirm-dialog',
}: ConfirmDialogProps) {
  const [internalSubmitting, setInternalSubmitting] = useState(false);
  const isBusy = isLoading || internalSubmitting;

  const modalRef = useRef<HTMLDivElement | null>(null);
  const cancelBtnRef = useRef<HTMLButtonElement | null>(null);
  const previousActiveElementRef = useRef<HTMLElement | null>(null);

  const titleId = useId();
  const descId = useId();

  // Focus trap & focus restoration
  useEffect(() => {
    if (!isOpen) return;

    // Store currently active element to restore focus when closing
    previousActiveElementRef.current = document.activeElement as HTMLElement | null;

    // Focus Cancel button (safe non-destructive action) on open
    const focusTimer = setTimeout(() => {
      if (cancelBtnRef.current) {
        cancelBtnRef.current.focus();
      } else if (modalRef.current) {
        modalRef.current.focus();
      }
    }, 30);

    return () => {
      clearTimeout(focusTimer);
      if (previousActiveElementRef.current && typeof previousActiveElementRef.current.focus === 'function') {
        previousActiveElementRef.current.focus();
      }
    };
  }, [isOpen]);

  // Handle Tab key trapping & Escape key closing
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      if (e.key === 'Escape') {
        if (!isBusy) {
          e.stopPropagation();
          onClose();
        }
        return;
      }

      if (e.key === 'Tab' && modalRef.current) {
        const focusableElements = modalRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );

        if (focusableElements.length === 0) return;

        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];

        if (e.shiftKey) {
          if (document.activeElement === firstElement) {
            e.preventDefault();
            lastElement.focus();
          }
        } else {
          if (document.activeElement === lastElement) {
            e.preventDefault();
            firstElement.focus();
          }
        }
      }
    },
    [isBusy, onClose]
  );

  // Prevent double submission & handle async execution
  const handleConfirm = async () => {
    if (isBusy) return;

    try {
      setInternalSubmitting(true);
      const result = onConfirm();
      if (result && typeof result.then === 'function') {
        await result;
      }
    } finally {
      setInternalSubmitting(false);
    }
  };

  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget && !isBusy) {
      onClose();
    }
  };

  if (!isOpen) return null;

  const renderIcon = () => {
    switch (variant) {
      case 'danger':
        return (
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
            <line x1="12" y1="9" x2="12" y2="13" />
            <line x1="12" y1="17" x2="12.01" y2="17" />
          </svg>
        );
      case 'warning':
        return (
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
        );
      case 'primary':
      default:
        return (
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            <polyline points="9 12 11 14 15 10" />
          </svg>
        );
    }
  };

  const modalContent = (
    <div
      className="confirm-dialog-backdrop"
      onClick={handleBackdropClick}
      data-testid={testId}
    >
      <div
        ref={modalRef}
        className="confirm-dialog-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descId}
        aria-busy={isBusy}
        tabIndex={-1}
        onKeyDown={handleKeyDown}
        data-testid={`${testId}-content`}
      >
        <button
          type="button"
          className="confirm-dialog-close-btn"
          onClick={onClose}
          disabled={isBusy}
          aria-label="Đóng hộp thoại"
          data-testid={`${testId}-close-btn`}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>

        <div className="confirm-dialog-header">
          <div className={`confirm-dialog-icon-wrapper variant-${variant}`}>
            {renderIcon()}
          </div>
          <div className="confirm-dialog-title-area">
            <h2 id={titleId} className="confirm-dialog-title" data-testid={`${testId}-title`}>
              {title}
            </h2>
          </div>
        </div>

        <div className="confirm-dialog-body">
          <div id={descId} className="confirm-dialog-description" data-testid={`${testId}-description`}>
            {description}
          </div>
        </div>

        <div className="confirm-dialog-actions">
          <button
            ref={cancelBtnRef}
            type="button"
            className="confirm-dialog-btn confirm-dialog-btn-cancel"
            onClick={onClose}
            disabled={isBusy}
            data-testid={`${testId}-cancel-btn`}
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            className={`confirm-dialog-btn confirm-dialog-btn-${variant}`}
            onClick={handleConfirm}
            disabled={isBusy}
            data-testid={`${testId}-confirm-btn`}
          >
            {isBusy && <span className="confirm-dialog-spinner" aria-hidden="true" />}
            <span>{confirmLabel}</span>
          </button>
        </div>
      </div>
    </div>
  );

  if (typeof document !== 'undefined') {
    return ReactDOM.createPortal(modalContent, document.body);
  }

  return modalContent;
}
