import { useMutation, useQueryClient } from "@tanstack/react-query";
import { cartKeys } from "../../cart/api/cart.keys";
import { checkoutApi } from "../api/checkout.api";
import type { ConfirmOrderVariables } from "../types/checkout.types";

export function useConfirmCheckoutOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (variables: ConfirmOrderVariables) =>
      checkoutApi.confirmOrder(variables),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: cartKeys.all });
    },
  });
}
