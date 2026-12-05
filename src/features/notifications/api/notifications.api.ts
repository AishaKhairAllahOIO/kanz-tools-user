import { axiosClient, unwrap } from "@shared/api/AxiosClient";
import type { ApiSuccess } from "@shared/api/api.types";
import { NOTIFICATIONS_ENDPOINTS } from "./notifications.endpoints";
import type { NotificationsPage } from "../types/notifications.types";

export const notificationsApi = {
  list: async (cursor?: string | null): Promise<NotificationsPage> =>
    unwrap(await axiosClient.get<ApiSuccess<NotificationsPage>>(NOTIFICATIONS_ENDPOINTS.list, { params: { pageSize: 20, ...(cursor ? { cursor } : {}) } })),
  unreadCount: async (): Promise<number> =>
    unwrap(await axiosClient.get<ApiSuccess<NotificationsPage>>(NOTIFICATIONS_ENDPOINTS.list, { params: { pageSize: 1 } })).unreadCount,
  markRead: async (id: string): Promise<void> => {
    await axiosClient.patch(NOTIFICATIONS_ENDPOINTS.read(id));
  },
  markAllRead: async (): Promise<void> => {
    await axiosClient.patch(NOTIFICATIONS_ENDPOINTS.readAll);
  },
};
