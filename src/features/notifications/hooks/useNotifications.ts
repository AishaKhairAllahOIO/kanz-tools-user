import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { notificationsApi } from "../api/notifications.api";

import { USE_MOCK } from "@app/config/app.config";

const KEY = ["notifications"] as const;
const POLL_MS = 30_000;

export const useNotifications = () =>
  useInfiniteQuery({
    queryKey: KEY,
    queryFn: ({ pageParam }) => notificationsApi.list(pageParam),
    initialPageParam: null as string | null,
    getNextPageParam: (last) => last.nextCursor,
    refetchInterval: POLL_MS,
    refetchOnWindowFocus: true,
  });

/** Unread count for the header badge; polled while the tab is visible and refreshed when it regains focus. */
export const useUnreadCount = (enabled: boolean) =>
  useQuery({
    queryKey: [...KEY, "unread"] as const,
    queryFn: notificationsApi.unreadCount,
    enabled: enabled && !USE_MOCK,
    refetchInterval: POLL_MS,
    refetchOnWindowFocus: true,
    staleTime: 10_000,
  });

export function useMarkNotificationRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => notificationsApi.markRead(id),
    onSettled: () => queryClient.invalidateQueries({ queryKey: KEY }),
  });
}

export function useMarkAllNotificationsRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => notificationsApi.markAllRead(),
    onSettled: () => queryClient.invalidateQueries({ queryKey: KEY }),
  });
}
