import { axiosClient, unwrap } from "@shared/api/AxiosClient";
import type { ApiSuccess } from "@shared/api/api.types";

export interface AppNotification {
  id: string;
  title: string;
  body: string | null;
  notificationType: string | null;
  referenceType: string | null;
  referenceId: string | null;
  isRead: boolean;
  createdAt: string;
}

export interface NotificationsPage {
  items: AppNotification[];
  nextCursor: string | null;
  unreadCount: number;
}

export const notificationsApi = {
  list: async (cursor?: string | null): Promise<NotificationsPage> =>
    unwrap(await axiosClient.get<ApiSuccess<NotificationsPage>>("/notifications", { params: { pageSize: 20, ...(cursor ? { cursor } : {}) } })),
  unreadCount: async (): Promise<number> =>
    unwrap(await axiosClient.get<ApiSuccess<NotificationsPage>>("/notifications", { params: { pageSize: 1 } })).unreadCount,
  markRead: async (id: string): Promise<void> => {
    await axiosClient.patch(`/notifications/${id}/read`);
  },
  markAllRead: async (): Promise<void> => {
    await axiosClient.patch("/notifications/read-all");
  },
};
