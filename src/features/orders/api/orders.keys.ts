import type { OrderStatus } from "../types/order.types";

export const ordersKeys = {
  all: ["orders"] as const,
  list: (status?: OrderStatus) => ["orders", "list", status ?? "all"] as const,
  detail: (orderId: string) => ["orders", "detail", orderId] as const,
};
