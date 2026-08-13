import { create } from 'zustand';

export type ToastTone = 'success' | 'warning' | 'error' | 'info';

export interface ToastMessage {
  id: string;
  message: string;
  tone: ToastTone;
}

interface UiState {
  toasts: ToastMessage[];
  isNavigationBusy: boolean;
  pushToast: (message: string, tone?: ToastTone) => string;
  dismissToast: (id: string) => void;
  setNavigationBusy: (busy: boolean) => void;
}

function createToastId() {
  return typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `toast_${Date.now()}_${Math.random().toString(36).slice(2)}`;
}

export const useUiStore = create<UiState>((set) => ({
  toasts: [],
  isNavigationBusy: false,
  pushToast: (message, tone = 'info') => {
    const id = createToastId();
    set((state) => ({ toasts: [...state.toasts, { id, message, tone }] }));
    return id;
  },
  dismissToast: (id) => set((state) => ({
    toasts: state.toasts.filter((toast) => toast.id !== id),
  })),
  setNavigationBusy: (isNavigationBusy) => set({ isNavigationBusy }),
}));
