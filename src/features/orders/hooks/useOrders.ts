import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { USE_MOCK } from "../../../shared/config/env";
import { ordersApi } from "../api/orders.api";
import { isOrderFinished } from "../lib/orderStatus";
import type { OrderPage, OrderStatus } from "../types/order.types";

export const ordersKeys = {
  all: ["orders"] as const,
  list: (status?: OrderStatus) => ["orders", "list", status ?? "all"] as const,
  detail: (orderId: string) => ["orders", "detail", orderId] as const,
};

export function useOrders(status?: OrderStatus) {
  return useInfiniteQuery({
    queryKey: ordersKeys.list(status),
    initialPageParam: undefined as string | undefined,
    queryFn: ({ pageParam }): Promise<OrderPage> =>
      USE_MOCK ? Promise.resolve({ items: [], nextCursor: null }) : ordersApi.list({ cursor: pageParam, status }),
    getNextPageParam: (last) => last.nextCursor ?? undefined,
  });
}

/** Detail refreshes itself while the order is still moving, so the status timeline stays live. */
export function useOrder(orderId: string) {
  return useQuery({
    queryKey: ordersKeys.detail(orderId),
    queryFn: () => ordersApi.detail(orderId),
    enabled: Boolean(orderId) && !USE_MOCK,
    refetchInterval: (query) => {
      const status = query.state.data?.status;
      return status && isOrderFinished(status) ? false : 20_000;
    },
  });
}
