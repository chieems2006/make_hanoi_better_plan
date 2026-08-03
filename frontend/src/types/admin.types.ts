import type { ReportPriority, ReportStatus } from './report.types';

export interface AdminReportsQuery {
  page?: number;
  limit?: number;
  status?: ReportStatus | 'all';
  priority?: ReportPriority | 'all';
  categoryId?: string;
  wardId?: string;
  query?: string;
}

export type TriageAction = 'accept' | 'reject' | 'duplicate';

export interface TriagePayload {
  action: TriageAction;
  categoryId?: string;
  priority?: ReportPriority;
  reason?: string;
  duplicateOf?: string;
  note?: string;
  version: number;
}

export interface AssignmentPayload {
  assignedDepartmentId?: string;
  assignedToStaffId?: string;
  assignedTo?: string;
  dueAt?: string;
  note?: string;
  version: number;
}

export interface AdminReportSummary {
  id: string;
  code: string;
  title: string;
  address: string;
  wardName: string;
  categoryName: string;
  status: ReportStatus;
  priority: ReportPriority;
  interestCount: number;
  version: number;
  submittedAt: string;
}
