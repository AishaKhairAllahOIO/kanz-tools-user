import { useMutation, useQueryClient } from "@tanstack/react-query";
import { cartKeys } from "../api/cart.keys";
import { cartApi } from "../api/cart.api";

export function useRemoveCartItem() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (itemId: string) => cartApi.removeItem(itemId),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: cartKeys.all });
    },
  });
}
