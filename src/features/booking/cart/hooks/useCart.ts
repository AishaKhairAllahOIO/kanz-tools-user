import { useQuery } from "@tanstack/react-query";
import { cartKeys } from "../api/cart.keys";
import { cartApi } from "../api/cart.api";

export function useCart(options: { enabled?: boolean } = {}) {
  return useQuery({
    queryKey: cartKeys.detail(),
    queryFn: cartApi.get,
    enabled: options.enabled ?? true,
  });
}
