export interface DashboardFilters {
  from?: string;
  to?: string;
  wardId?: string;
  categoryId?: string;
  departmentId?: string;
}

export interface DashboardKpi {
  newCount: number;
  inProgressCount: number;
  overdueCount: number;
  completedCount: number;
  slaOnTimeRate?: number;
  averageResolutionHours?: number;
}

export interface DashboardSeriesPoint {
  label: string;
  value: number;
}

export interface DashboardDistributionItem {
  id: string;
  label: string;
  value: number;
  color?: string;
}

export interface DashboardOverdueItem {
  id: string;
  code: string;
  title: string;
  dueAt: string;
  wardName: string;
  categoryName: string;
  assignedToName?: string;
}

export interface DashboardResponse {
  kpi: DashboardKpi;
  trend: DashboardSeriesPoint[];
  byCategory: DashboardDistributionItem[];
  byWard?: DashboardDistributionItem[];
  overdue: DashboardOverdueItem[];
  generatedAt?: string;
}
