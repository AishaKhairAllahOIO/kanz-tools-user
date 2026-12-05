import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { USE_MOCK } from "@app/config/app.config";
import { ordersKeys } from "../api/orders.keys";
import { ordersApi } from "../api/orders.api";
import { isOrderFinished } from "../utils/orderStatus";
import type { OrderPage, OrderStatus } from "../types/order.types";

export function useOrders(status?: OrderStatus) {
  return useInfiniteQuery({
    queryKey: ordersKeys.list(status),
    initialPageParam: undefined as string | undefined,
    queryFn: ({ pageParam }): Promise<OrderPage> =>
      USE_MOCK ? Promise.resolve({ items: [], nextCursor: null }) : ordersApi.list({ cursor: pageParam, status }),
    getNextPageParam: (last) => last.nextCursor ?? undefined,
  });
}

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
