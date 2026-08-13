import { create } from 'zustand';
import type { ReportedSeverity } from '@/types/report.types';
import type { LocationSource } from '@/types/map.types';

export interface ReportDraftState {
  latitude: number | null;
  longitude: number | null;
  locationSource: LocationSource;
  formattedAddress: string;
  wardId: string;
  wardName: string;
  categoryId: string;
  title: string;
  description: string;
  reportedSeverity: ReportedSeverity;
  duplicateCheckUnavailable: boolean;
  duplicateReason: string;
}

interface ReportStore {
  draft: ReportDraftState;
  currentStep: 1 | 2 | 3 | 4 | 5;
  setDraft: (patch: Partial<ReportDraftState>) => void;
  replaceDraft: (draft: ReportDraftState) => void;
  setCurrentStep: (step: ReportStore['currentStep']) => void;
  reset: () => void;
}

const initialDraft: ReportDraftState = {
  latitude: null,
  longitude: null,
  locationSource: 'pin',
  formattedAddress: '',
  wardId: '',
  wardName: '',
  categoryId: '',
  title: '',
  description: '',
  reportedSeverity: 'medium',
  duplicateCheckUnavailable: false,
  duplicateReason: '',
};

export const useReportStore = create<ReportStore>((set) => ({
  draft: { ...initialDraft },
  currentStep: 1,
  setDraft: (patch) => set((state) => ({ draft: { ...state.draft, ...patch } })),
  replaceDraft: (draft) => set({ draft }),
  setCurrentStep: (currentStep) => set({ currentStep }),
  reset: () => set({ draft: { ...initialDraft }, currentStep: 1 }),
}));
