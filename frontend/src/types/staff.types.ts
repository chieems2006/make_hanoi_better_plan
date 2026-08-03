import type { ReportImage, ReportPriority, ReportStatus } from './report.types';

export interface StaffReportQuery {
  page?: number;
  limit?: number;
  tab?: 'new_assigned' | 'rework' | 'completed';
  status?: Extract<ReportStatus, 'accepted' | 'in_progress' | 'rework'> | 'all' | ReportStatus;
  priority?: ReportPriority;
  due?: 'overdue' | 'today' | 'upcoming';
  west?: number;
  south?: number;
  east?: number;
  north?: number;
}

export interface StaffTaskSummary {
  id: string;
  code: string;
  title: string;
  address: string;
  categoryName: string;
  priority: ReportPriority;
  status: Extract<ReportStatus, 'accepted' | 'in_progress' | 'rework'> | ReportStatus;
  dueAt: string;
  progressPercent?: number;
  version: number;
  coverImage?: Pick<ReportImage, 'url' | 'thumbnailUrl' | 'alt'> | string;
}

export interface StartProcessingPayload {
  version: number;
}

export interface ProgressUpdatePayload {
  progressNote: string;
  visibility: 'public' | 'internal';
  progressPercent?: number;
  attachments?: File[];
  version: number;
}

export interface ResolutionPayload {
  actionTaken: string;
  resultSummary: string;
  afterImages: File[];
  completionLocation?: {
    latitude: number;
    longitude: number;
    accuracyMeters?: number;
  };
  version: number;
}
