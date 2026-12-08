import type { Pagination } from "./api.types";

export interface AppNotification {
  id: string;
  title: string;
  body: string;
  imageUrl: string | null;
  // FCM string key/value pairs sent with the push
  data: Record<string, string> | null;
  sentAt: string | null;
  isRead: boolean;
  readAt: string | null;
}

export interface NotificationsData {
  notifications: AppNotification[];
  pagination: Pagination;
}

export interface NotificationsParams {
  page?: number;
  limit?: number;
}
