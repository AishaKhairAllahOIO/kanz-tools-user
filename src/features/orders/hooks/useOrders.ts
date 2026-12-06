import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { ordersKeys } from "../api/orders.keys";
import { ordersApi } from "../api/orders.api";
import { isOrderFinished } from "../utils/orderStatus";
import type { OrderPage, OrderStatus } from "../types/order.types";

export function useOrders(status?: OrderStatus) {
  return useInfiniteQuery({
    queryKey: ordersKeys.list(status),
    initialPageParam: undefined as string | undefined,
    queryFn: ({ pageParam }): Promise<OrderPage> =>
      ordersApi.list({ cursor: pageParam, status }),
    getNextPageParam: (last) => last.nextCursor ?? undefined,
    // Switching the status filter keeps the previous list on screen until the new one arrives.
    placeholderData: (previous) => previous,
  });
}

export function useOrder(orderId: string) {
  return useQuery({
    queryKey: ordersKeys.detail(orderId),
    queryFn: () => ordersApi.detail(orderId),
    enabled: Boolean(orderId),
    refetchInterval: (query) => {
      const status = query.state.data?.status;
      return status && isOrderFinished(status) ? false : 20_000;
    },
  });
}
