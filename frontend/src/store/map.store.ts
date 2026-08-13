import { create } from 'zustand';
import { HANOI_DEFAULT_VIEW, MAP_FILTER_DEFAULTS } from '@/constants/map.constants';
import type { StorySheetTabId } from '@/constants/ui.constants';
import type { MapBounds, MapDisplayMode, MapFilters, MapViewState } from '@/types/map.types';

interface MapState extends MapViewState {
  selectedReportId: string | null;
  activeStoryTab: StorySheetTabId;
  filters: MapFilters;
  displayMode: MapDisplayMode;
  isMapUnavailable: boolean;
  setSelectedReportId: (reportId: string | null) => void;
  setActiveStoryTab: (tab: StorySheetTabId) => void;
  setView: (view: Partial<MapViewState>) => void;
  setBounds: (bounds: MapBounds) => void;
  setFilters: (filters: MapFilters | ((current: MapFilters) => MapFilters)) => void;
  patchFilters: (filters: Partial<MapFilters>) => void;
  resetFilters: () => void;
  setDisplayMode: (mode: MapDisplayMode) => void;
  setMapUnavailable: (unavailable: boolean) => void;
  resetMapContext: () => void;
}

const defaultFilters: MapFilters = { ...MAP_FILTER_DEFAULTS };

export const useMapStore = create<MapState>((set) => ({
  center: { ...HANOI_DEFAULT_VIEW.center },
  zoom: HANOI_DEFAULT_VIEW.zoom,
  bounds: undefined,
  selectedReportId: null,
  activeStoryTab: 'overview',
  filters: defaultFilters,
  displayMode: 'map',
  isMapUnavailable: false,

  setSelectedReportId: (selectedReportId) => set({ selectedReportId }),
  setActiveStoryTab: (activeStoryTab) => set({ activeStoryTab }),
  setView: (view) => set((state) => ({ ...state, ...view })),
  setBounds: (bounds) => set({ bounds }),
  setFilters: (filters) => set((state) => ({
    filters: typeof filters === 'function' ? filters(state.filters) : filters,
  })),
  patchFilters: (filters) => set((state) => ({ filters: { ...state.filters, ...filters } })),
  resetFilters: () => set({ filters: { ...defaultFilters } }),
  setDisplayMode: (displayMode) => set({ displayMode }),
  setMapUnavailable: (isMapUnavailable) => set({
    isMapUnavailable,
    displayMode: isMapUnavailable ? 'list' : 'map',
  }),
  resetMapContext: () => set({
    center: { ...HANOI_DEFAULT_VIEW.center },
    zoom: HANOI_DEFAULT_VIEW.zoom,
    bounds: undefined,
    selectedReportId: null,
    activeStoryTab: 'overview',
    filters: { ...defaultFilters },
    displayMode: 'map',
    isMapUnavailable: false,
  }),
}));
