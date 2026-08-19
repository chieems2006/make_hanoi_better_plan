import type { UserRole } from './auth.types';
import type { GeoJSONPoint, LocationMeta } from './map.types';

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
export type ReportedSeverity = 'low' | 'medium' | 'high';
export type ReportImageStage = 'before' | 'progress' | 'after' | 'rework';
export type MessageVisibility = 'public' | 'internal';
export type InterestSource = 'story_sheet' | 'nearby_duplicate' | 'my_reports';

export type ReportAllowedAction =
  | 'add_interest'
  | 'remove_interest'
  | 'toggle_interest'
  | 'send_message'
  | 'confirm_result'
  | 'request_rework'
  | 'start_processing'
  | 'update_progress'
  | 'submit_resolution'
  | 'triage'
  | 'assign';

export interface CategorySummary {
  id: string;
  code: string;
  name: string;
  color: string;
  icon?: string;
  isActive?: boolean;
}

export interface WardSummary {
  id: string;
  code: string;
  name: string;
  type: 'ward';
  isActive?: boolean;
}

export interface ReportImage {
  id: string;
  url: string;
  thumbnailUrl?: string;
  alt: string;
  stage: ReportImageStage;
  createdAt: string;
}

export interface ReportEvent {
  id: string;
  label: string;
  detail: string;
  occurredAt: string;
  actorRole: UserRole | 'SYSTEM';
  visibility?: MessageVisibility;
}

export interface ReportMessage {
  id: string;
  author: string;
  authorRole: UserRole;
  content: string;
  createdAt: string;
  visibility: MessageVisibility;
}

export interface MapBubbleDTO {
  id: string;
  code: string;
  publicLocation: { lat: number; lng: number };
  category: CategorySummary;
  interestCount: number;
  priority: ReportPriority;
  status: ReportStatus;
  isVerified: boolean;
  title: string;
  summary: string;
  coverImage?: Pick<ReportImage, 'url' | 'thumbnailUrl' | 'alt'>;
  updatedAt: string;
  version: number;
}

/** DTO chi tiết dùng cho Story Sheet. */
export interface StoryReport extends MapBubbleDTO {
  address: string;
  ward: string;
  wardId?: string;
  isInterested: boolean;
  images: ReportImage[];
  events: ReportEvent[];
  messages: ReportMessage[];
  allowedActions: ReportAllowedAction[] | string[];
  dueAt?: string | null;
  duplicateOf?: { id: string; code: string } | null;
}

export interface NearbyReportCandidate extends MapBubbleDTO {
  distanceMeters?: number;
}

export interface InterestToggleResponse {
  reportId: string;
  isInterested: boolean;
  interestCount: number;
  version: number;
  canonicalReportId?: string;
}

export interface CreateReportInput {
  title: string;
  description: string;
  categoryId: string;
  reportedSeverity: ReportedSeverity;
  location: GeoJSONPoint;
  locationMeta: LocationMeta;
  images: File[];
  duplicateCheckUnavailable?: boolean;
  duplicateReason?: string;
}

export interface CreateReportResponse {
  id: string;
  code: string;
  status?: ReportStatus;
  version?: number;
}

export interface MyReportSummary {
  id: string;
  code: string;
  title: string;
  category: CategorySummary;
  ward: WardSummary;
  status: ReportStatus;
  priority: ReportPriority;
  interestCount: number;
  updatedAt: string;
  coverImage?: Pick<ReportImage, 'url' | 'thumbnailUrl' | 'alt'>;
}

export interface MyReportsQuery {
  tab: 'created' | 'following';
  page?: number;
  limit?: number;
  status?: ReportStatus;
  categoryId?: string;
  wardId?: string;
  query?: string;
}

export interface NearbyReportsQuery {
  longitude: number;
  latitude: number;
  categoryId: string;
  maxDistance?: number;
}

export interface SendMessagePayload {
  body: string;
  visibility?: MessageVisibility;
}

export interface ConfirmationPayload {
  decision: 'accept' | 'rework';
  comment?: string;
  version: number;
  attachments?: File[];
}
