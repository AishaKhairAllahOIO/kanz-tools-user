export const ORDERS_ENDPOINTS = {
  list: "/orders",
  detail: (orderId: string) => `/orders/${orderId}`,
} as const;
