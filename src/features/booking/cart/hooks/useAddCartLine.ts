import { useMutation, useQueryClient } from "@tanstack/react-query";
import { cartKeys } from "../api/cart.keys";
import { cartApi } from "../api/cart.api";
import type { CartLineInput } from "../types/cart.types";

export function useAddCartLine() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CartLineInput) => cartApi.addLine(payload),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: cartKeys.all });
    },
  });
}
