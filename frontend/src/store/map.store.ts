import { create } from 'zustand';
import type { MapFilters } from '@/types/map.types';

interface MapState {
  selectedReportId: string | null;
  filters: MapFilters;
  setSelectedReportId: (id: string | null) => void;
  setFilters: (filters: MapFilters) => void;
}

export const useMapStore = create<MapState>((set) => ({
  selectedReportId: null,
  filters: {},
  setSelectedReportId: (selectedReportId) => set({ selectedReportId }),
  setFilters: (filters) => set({ filters }),
}));
