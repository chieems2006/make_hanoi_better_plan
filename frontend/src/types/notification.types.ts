export interface NotificationItem {
  id: string;
  type: string;
  entityId?: string;
  title: string;
  body: string;
  createdAt: string;
  readAt?: string | null;
}

export interface NotificationQuery {
  page?: number;
  limit?: number;
  unreadOnly?: boolean;
}
