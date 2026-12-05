export const NOTIFICATIONS_ENDPOINTS = {
  list: "/notifications",
  read: (id: string) => `/notifications/${id}/read`,
  deviceTokens: "/notifications/device-tokens",
  readAll: "/notifications/read-all",
} as const;
