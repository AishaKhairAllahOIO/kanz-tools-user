import { useQuery } from "@tanstack/react-query";
import { ordersKeys } from "../api/orders.keys";
import { ordersApi } from "../api/orders.api";

export function useOrder(orderId: string) {
  return useQuery({
    queryKey: ordersKeys.detail(orderId),
    queryFn: () => ordersApi.getById(orderId),
    enabled: Boolean(orderId),
  });
}
