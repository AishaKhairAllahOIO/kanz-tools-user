export const ORDERS_ENDPOINTS = {
  LIST: "/orders",
  DETAIL: (orderId: string) => `/orders/${orderId}`,
} as const;
