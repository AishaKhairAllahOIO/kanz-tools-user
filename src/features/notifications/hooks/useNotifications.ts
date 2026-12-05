import { notificationsKeys } from "../api/notifications.keys";
import { useInfiniteQuery, useMutation, useQuery, useQueryClient, type InfiniteData, type QueryClient } from "@tanstack/react-query";
import { notificationsApi } from "../api/notifications.api";
import type { NotificationsPage } from "../types/notifications.types";

import { USE_MOCK } from "@app/config/app.config";

const POLL_MS = 30_000;

export const useNotifications = () =>
  useInfiniteQuery({
    queryKey: notificationsKeys.all,
    queryFn: ({ pageParam }) => notificationsApi.list(pageParam),
    initialPageParam: null as string | null,
    getNextPageParam: (last) => last.nextCursor,
    refetchInterval: POLL_MS,
    refetchOnWindowFocus: true,
  });

/** Unread count for the header badge; polled while the tab is visible and refreshed when it regains focus. */
export const useUnreadCount = (enabled: boolean) =>
  useQuery({
    queryKey: notificationsKeys.unread(),
    queryFn: notificationsApi.unreadCount,
    enabled: enabled && !USE_MOCK,
    refetchInterval: POLL_MS,
    refetchOnWindowFocus: true,
    staleTime: 10_000,
  });

type NotificationsData = InfiniteData<NotificationsPage, string | null>;

/** Optimistically rewrites every cached notification page; returns the snapshots so a failure can roll back. */
async function patchNotifications(
  queryClient: QueryClient,
  patch: (page: NotificationsPage) => NotificationsPage,
  unreadPatch: (count: number) => number,
) {
  await queryClient.cancelQueries({ queryKey: notificationsKeys.all });
  const list = queryClient.getQueryData<NotificationsData>(notificationsKeys.all);
  const unread = queryClient.getQueryData<number>(notificationsKeys.unread());
  if (list) {
    queryClient.setQueryData<NotificationsData>(notificationsKeys.all, { ...list, pages: list.pages.map(patch) });
  }
  if (unread !== undefined) queryClient.setQueryData<number>(notificationsKeys.unread(), unreadPatch(unread));
  return { list, unread };
}

function rollbackNotifications(queryClient: QueryClient, snapshot?: { list?: NotificationsData; unread?: number }) {
  if (!snapshot) return;
  if (snapshot.list) queryClient.setQueryData(notificationsKeys.all, snapshot.list);
  if (snapshot.unread !== undefined) queryClient.setQueryData(notificationsKeys.unread(), snapshot.unread);
}

export function useMarkNotificationRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => notificationsApi.markRead(id),
    onMutate: (id) => {
      const wasUnread = queryClient
        .getQueryData<NotificationsData>(notificationsKeys.all)
        ?.pages.some((page) => page.items.some((item) => item.id === id && !item.isRead));
      return patchNotifications(
        queryClient,
        (page) => ({
          ...page,
          unreadCount: wasUnread ? Math.max(0, page.unreadCount - 1) : page.unreadCount,
          items: page.items.map((item) => (item.id === id ? { ...item, isRead: true } : item)),
        }),
        (count) => (wasUnread ? Math.max(0, count - 1) : count),
      );
    },
    onError: (_error, _id, snapshot) => rollbackNotifications(queryClient, snapshot),
    onSettled: () => queryClient.invalidateQueries({ queryKey: notificationsKeys.all }),
  });
}

export function useMarkAllNotificationsRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => notificationsApi.markAllRead(),
    onMutate: () =>
      patchNotifications(
        queryClient,
        (page) => ({ ...page, unreadCount: 0, items: page.items.map((item) => ({ ...item, isRead: true })) }),
        () => 0,
      ),
    onError: (_error, _vars, snapshot) => rollbackNotifications(queryClient, snapshot),
    onSettled: () => queryClient.invalidateQueries({ queryKey: notificationsKeys.all }),
  });
}
