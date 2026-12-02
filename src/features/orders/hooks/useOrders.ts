import { useQuery } from "@tanstack/react-query";
import { ordersKeys } from "../api/orders.keys";
import { ordersApi } from "../api/orders.api";
import type { OrdersParams } from "../types/order.types";

export function useOrders(params: OrdersParams = {}) {
  return useQuery({
    queryKey: ordersKeys.list(params),
    queryFn: () => ordersApi.getAll(params),
  });
}
