export type ReportStatus =
  | 'new'
  | 'accepted'
  | 'in_progress'
  | 'pending_confirmation'
  | 'completed'
  | 'rework'
  | 'rejected'
  | 'duplicate';

export type ReportPriority = 'low' | 'medium' | 'high' | 'urgent';

export interface MapBubbleDTO {
  id: string;
  code: string;
  publicLocation: { lat: number; lng: number };
  category: { code: string; name: string; color: string; icon?: string };
  interestCount: number;
  priority: ReportPriority;
  status: ReportStatus;
  isVerified: boolean;
  title: string;
  summary: string;
  updatedAt: string;
  version: number;
}
