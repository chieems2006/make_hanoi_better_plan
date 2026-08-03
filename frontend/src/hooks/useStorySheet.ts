import { useEffect, useRef, type RefObject } from 'react';

export interface UseStorySheetOptions {
  isOpen: boolean;
  onClose: () => void;
  titleRef: RefObject<HTMLElement>;
  getReturnFocusElement?: () => HTMLElement | null;
}

/** Quản lý Escape và chuyển/khôi phục focus cho Story Sheet. */
export function useStorySheet({
  isOpen,
  onClose,
  titleRef,
  getReturnFocusElement,
}: UseStorySheetOptions) {
  const wasOpenRef = useRef(false);

  useEffect(() => {
    if (!isOpen) return;

    wasOpenRef.current = true;
    const animationFrameId = window.requestAnimationFrame(() => {
      titleRef.current?.focus();
    });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      onClose();
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      window.cancelAnimationFrame(animationFrameId);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose, titleRef]);

  useEffect(() => {
    if (isOpen || !wasOpenRef.current) return;
    wasOpenRef.current = false;
    getReturnFocusElement?.()?.focus();
  }, [getReturnFocusElement, isOpen]);
}
