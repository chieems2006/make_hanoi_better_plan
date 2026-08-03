import { useCallback, useMemo, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  HANOI_DEFAULT_VIEW,
  MAP_FILTER_DEFAULTS,
} from '@/constants/map.constants';
import { REPORT_PRIORITIES } from '@/constants/report-priority';
import { REPORT_STATUSES } from '@/constants/report-status';
import { ROUTE_QUERY_KEYS } from '@/constants/routes';
import { STORY_SHEET_TABS, type StorySheetTabId } from '@/constants/ui.constants';
import type { MapFilters } from '@/types/map.types';
import type { ReportPriority, ReportStatus } from '@/types/report.types';

function readFiniteNumber(value: string | null, fallback: number) {
  if (value === null || value.trim() === '') return fallback;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function isReportStatus(value: string | null): value is ReportStatus {
  return value !== null && REPORT_STATUSES.some((status) => status === value);
}

function isReportPriority(value: string | null): value is ReportPriority {
  return value !== null && REPORT_PRIORITIES.some((priority) => priority === value);
}

function isStoryTab(value: string | null): value is StorySheetTabId {
  return value !== null && STORY_SHEET_TABS.some((tab) => tab.id === value);
}

function setOrDelete(params: URLSearchParams, key: string, value: string | null | undefined) {
  if (value === null || value === undefined || value.trim() === '') params.delete(key);
  else params.set(key, value);
}

/**
 * Đồng bộ reportId, tab Story Sheet, filter, tâm và zoom vào URL để hỗ trợ deep link,
 * reload và Back/Forward mà không làm mất context bản đồ.
 */
export function useMapUrlState() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const reportOpenedByHookRef = useRef(false);

  const state = useMemo(() => {
    const rawLat = readFiniteNumber(
      searchParams.get(ROUTE_QUERY_KEYS.LATITUDE),
      HANOI_DEFAULT_VIEW.center.lat,
    );
    const rawLng = readFiniteNumber(
      searchParams.get(ROUTE_QUERY_KEYS.LONGITUDE),
      HANOI_DEFAULT_VIEW.center.lng,
    );
    const rawZoom = readFiniteNumber(
      searchParams.get(ROUTE_QUERY_KEYS.ZOOM),
      HANOI_DEFAULT_VIEW.zoom,
    );

    const statusValue = searchParams.get(ROUTE_QUERY_KEYS.STATUS);
    const priorityValue = searchParams.get(ROUTE_QUERY_KEYS.PRIORITY);
    const tabValue = searchParams.get(ROUTE_QUERY_KEYS.STORY_TAB);

    const filters: MapFilters = {
      categoryId: searchParams.get(ROUTE_QUERY_KEYS.CATEGORY) ?? undefined,
      status: isReportStatus(statusValue) ? statusValue : undefined,
      wardId: searchParams.get(ROUTE_QUERY_KEYS.WARD) ?? undefined,
      priority: isReportPriority(priorityValue) ? priorityValue : undefined,
      query: searchParams.get(ROUTE_QUERY_KEYS.SEARCH) ?? MAP_FILTER_DEFAULTS.query,
    };

    return {
      center: {
        lat: Math.min(90, Math.max(-90, rawLat)),
        lng: Math.min(180, Math.max(-180, rawLng)),
      },
      zoom: Math.min(
        HANOI_DEFAULT_VIEW.maxZoom,
        Math.max(HANOI_DEFAULT_VIEW.minZoom, rawZoom),
      ),
      filters,
      selectedReportId: searchParams.get(ROUTE_QUERY_KEYS.REPORT_ID),
      activeTab: isStoryTab(tabValue) ? tabValue : ('overview' as StorySheetTabId),
    };
  }, [searchParams]);

  const updateParams = useCallback(
    (updater: (next: URLSearchParams) => void, replace = true) => {
      const next = new URLSearchParams(searchParams);
      updater(next);
      setSearchParams(next, { replace });
    },
    [searchParams, setSearchParams],
  );

  const setViewport = useCallback(
    (center: { lat: number; lng: number }, zoom: number) => {
      updateParams((next) => {
        next.set(ROUTE_QUERY_KEYS.LATITUDE, center.lat.toFixed(6));
        next.set(ROUTE_QUERY_KEYS.LONGITUDE, center.lng.toFixed(6));
        next.set(ROUTE_QUERY_KEYS.ZOOM, String(Math.round(zoom)));
      });
    },
    [updateParams],
  );

  const setFilters = useCallback(
    (filters: Partial<MapFilters>) => {
      updateParams((next) => {
        if ('categoryId' in filters) {
          setOrDelete(next, ROUTE_QUERY_KEYS.CATEGORY, filters.categoryId);
        }
        if ('status' in filters) setOrDelete(next, ROUTE_QUERY_KEYS.STATUS, filters.status);
        if ('wardId' in filters) setOrDelete(next, ROUTE_QUERY_KEYS.WARD, filters.wardId);
        if ('priority' in filters) {
          setOrDelete(next, ROUTE_QUERY_KEYS.PRIORITY, filters.priority);
        }
        if ('query' in filters) setOrDelete(next, ROUTE_QUERY_KEYS.SEARCH, filters.query);
      });
    },
    [updateParams],
  );

  const resetFilters = useCallback(() => {
    updateParams((next) => {
      next.delete(ROUTE_QUERY_KEYS.CATEGORY);
      next.delete(ROUTE_QUERY_KEYS.STATUS);
      next.delete(ROUTE_QUERY_KEYS.WARD);
      next.delete(ROUTE_QUERY_KEYS.PRIORITY);
      next.delete(ROUTE_QUERY_KEYS.SEARCH);
    });
  }, [updateParams]);

  const openReport = useCallback(
    (reportId: string) => {
      reportOpenedByHookRef.current = true;
      updateParams((next) => {
        next.set(ROUTE_QUERY_KEYS.REPORT_ID, reportId);
        next.set(ROUTE_QUERY_KEYS.STORY_TAB, 'overview');
      }, false);
    },
    [updateParams],
  );

  const closeReport = useCallback(() => {
    if (reportOpenedByHookRef.current) {
      reportOpenedByHookRef.current = false;
      navigate(-1);
      return;
    }

    updateParams((next) => {
      next.delete(ROUTE_QUERY_KEYS.REPORT_ID);
      next.delete(ROUTE_QUERY_KEYS.STORY_TAB);
    });
  }, [navigate, updateParams]);

  const setActiveTab = useCallback(
    (tab: StorySheetTabId) => {
      updateParams((next) => next.set(ROUTE_QUERY_KEYS.STORY_TAB, tab));
    },
    [updateParams],
  );

  return {
    ...state,
    setViewport,
    setFilters,
    resetFilters,
    openReport,
    closeReport,
    setActiveTab,
  };
}
