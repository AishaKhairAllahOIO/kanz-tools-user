import type { OrdersParams } from "../types/order.types";

export const ordersKeys = {
  all: ["orders"] as const,
  list: (params: OrdersParams = {}) =>
    [...ordersKeys.all, "list", params] as const,
  detail: (orderId: string) =>
    [...ordersKeys.all, "detail", orderId] as const,
} as const;
