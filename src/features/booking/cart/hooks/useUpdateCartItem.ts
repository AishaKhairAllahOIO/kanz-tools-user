import { useMutation, useQueryClient } from "@tanstack/react-query";
import { cartKeys } from "../api/cart.keys";
import { cartApi } from "../api/cart.api";
import type { CartItemUpdate } from "../types/cart.types";

export function useUpdateCartItem() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (variables: { itemId: string; payload: CartItemUpdate }) =>
      cartApi.updateItem(variables),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: cartKeys.all });
    },
  });
}
