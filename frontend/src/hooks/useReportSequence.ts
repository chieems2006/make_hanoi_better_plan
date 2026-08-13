import { useMemo } from 'react';

/** Điều hướng Trước/Sau chỉ trong tập report đang được lọc trên bản đồ. */
export function useReportSequence(
  filteredReportIds: readonly string[],
  selectedReportId: string | null,
) {
  return useMemo(() => {
    const currentIndex = selectedReportId
      ? filteredReportIds.indexOf(selectedReportId)
      : -1;

    return {
      currentIndex,
      previousReportId: currentIndex > 0 ? filteredReportIds[currentIndex - 1] : null,
      nextReportId:
        currentIndex >= 0 && currentIndex < filteredReportIds.length - 1
          ? filteredReportIds[currentIndex + 1]
          : null,
      hasPrevious: currentIndex > 0,
      hasNext: currentIndex >= 0 && currentIndex < filteredReportIds.length - 1,
    };
  }, [filteredReportIds, selectedReportId]);
}
