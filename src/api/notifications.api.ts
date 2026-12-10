import type {
  ApiResponse,
  NotificationsData,
  NotificationsParams,
} from "@/types";
import { apiConnector } from "./apiConnector";
import { notificationEndpoints } from "./apis";

const {
  MY_NOTIFICATIONS_API,
  UNREAD_COUNT_API,
  READ_ALL_API,
  READ_API,
  FCM_TOKEN_API,
} = notificationEndpoints;

export const notificationsQueryKey = ["notifications", "me"] as const;
export const unreadCountQueryKey = ["notifications", "unread-count"] as const;

export const getMyNotifications = async (
  params: NotificationsParams = {},
): Promise<ApiResponse<NotificationsData>> => {
  const { data } = await apiConnector({
    method: "GET",
    url: MY_NOTIFICATIONS_API,
    params: { ...params },
  });
  return data;
};

export const getUnreadCount = async (): Promise<
  ApiResponse<{ count: number }>
> => {
  const { data } = await apiConnector({ method: "GET", url: UNREAD_COUNT_API });
  return data;
};

export const markNotificationRead = async (
  id: string,
): Promise<ApiResponse<null>> => {
  const { data } = await apiConnector({ method: "PATCH", url: READ_API(id) });
  return data;
};

export const markAllNotificationsRead = async (): Promise<
  ApiResponse<{ count: number }>
> => {
  const { data } = await apiConnector({ method: "PATCH", url: READ_ALL_API });
  return data;
};

export const syncFcmToken = async (
  fcmToken: string,
): Promise<ApiResponse<null>> => {
  const { data } = await apiConnector({
    method: "POST",
    url: FCM_TOKEN_API,
    bodyData: { token: fcmToken },
  });
  return data;
};
