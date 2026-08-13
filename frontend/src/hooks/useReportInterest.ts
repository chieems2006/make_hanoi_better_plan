import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { MapBubbleDTO } from '@/types/report.types';

export interface ToggleInterestInput {
  reportId: string;
  nextInterested: boolean;
}

export interface ToggleInterestResult {
  reportId: string;
  isInterested: boolean;
  interestCount: number;
  version: number;
  canonicalReportId?: string;
}

type ToggleInterestRequest = (input: ToggleInterestInput) => Promise<ToggleInterestResult>;

type InterestBearingDetail = {
  id: string;
  interestCount: number;
  isInterested?: boolean;
  version?: number;
};

function updateMapReports(
  reports: MapBubbleDTO[] | undefined,
  result: Pick<ToggleInterestResult, 'reportId' | 'interestCount' | 'version'>,
) {
  if (!reports) return reports;
  return reports.map((report) =>
    report.id === result.reportId
      ? { ...report, interestCount: result.interestCount, version: result.version }
      : report,
  );
}

/**
 * Optimistic update + rollback cho CTA “Tôi cũng gặp vấn đề này”.
 * Hàm request được truyền từ service để hook không gọi axios/fetch trực tiếp.
 */
export function useReportInterest(toggleInterestRequest: ToggleInterestRequest) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: toggleInterestRequest,
    onMutate: async ({ reportId, nextInterested }) => {
      await Promise.all([
        queryClient.cancelQueries({ queryKey: ['reports', 'map'] }),
        queryClient.cancelQueries({ queryKey: ['reports', 'detail', reportId] }),
      ]);

      const mapSnapshots = queryClient.getQueriesData<MapBubbleDTO[]>({
        queryKey: ['reports', 'map'],
      });
      const detailKey = ['reports', 'detail', reportId] as const;
      const detailSnapshot = queryClient.getQueryData<InterestBearingDetail>(detailKey);
      const delta = nextInterested ? 1 : -1;

      queryClient.setQueriesData<MapBubbleDTO[]>(
        { queryKey: ['reports', 'map'] },
        (reports) => {
          if (!reports) return reports;
          return reports.map((report) =>
            report.id === reportId
              ? { ...report, interestCount: Math.max(0, report.interestCount + delta) }
              : report,
          );
        },
      );

      queryClient.setQueryData<InterestBearingDetail>(detailKey, (detail) =>
        detail
          ? {
              ...detail,
              isInterested: nextInterested,
              interestCount: Math.max(0, detail.interestCount + delta),
            }
          : detail,
      );

      return { mapSnapshots, detailKey, detailSnapshot };
    },
    onError: (_error, _variables, context) => {
      context?.mapSnapshots.forEach(([queryKey, data]) => {
        queryClient.setQueryData(queryKey, data);
      });
      if (context) queryClient.setQueryData(context.detailKey, context.detailSnapshot);
    },
    onSuccess: (result) => {
      queryClient.setQueriesData<MapBubbleDTO[]>(
        { queryKey: ['reports', 'map'] },
        (reports) => updateMapReports(reports, result),
      );

      queryClient.setQueryData<InterestBearingDetail>(
        ['reports', 'detail', result.reportId],
        (detail) =>
          detail
            ? {
                ...detail,
                interestCount: result.interestCount,
                isInterested: result.isInterested,
                version: result.version,
              }
            : detail,
      );
    },
  });
}
