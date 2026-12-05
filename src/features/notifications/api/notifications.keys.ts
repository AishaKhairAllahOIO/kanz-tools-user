export const notificationsKeys = {
  all: ["notifications"] as const,
  unread: () => [...notificationsKeys.all, "unread"] as const,
} as const;
