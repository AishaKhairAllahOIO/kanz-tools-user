import { useQuery } from "@tanstack/react-query";
import { cartKeys } from "../api/cart.keys";
import { cartApi } from "../api/cart.api";

export function useCart() {
  return useQuery({
    queryKey: cartKeys.detail(),
    queryFn: cartApi.get,
  });
}
