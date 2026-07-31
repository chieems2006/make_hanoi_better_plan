import { create } from 'zustand';

interface ReportDraftState {
  title: string;
  description: string;
  setDraft: (draft: Partial<Pick<ReportDraftState, 'title' | 'description'>>) => void;
  reset: () => void;
}

export const useReportStore = create<ReportDraftState>((set) => ({
  title: '',
  description: '',
  setDraft: (draft) => set(draft),
  reset: () => set({ title: '', description: '' }),
}));
