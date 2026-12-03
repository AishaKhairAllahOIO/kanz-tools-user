export const ORDERS_PATHS = {
  list: "/orders",
  details: "/orders/:orderId",
} as const;

export const orderDetailsPath = (orderId: string) => ORDERS_PATHS.details.replace(":orderId", orderId);
