import { useMutation } from "@tanstack/react-query";
import { checkoutApi } from "../api/checkout.api";
export function useCreateCheckoutQuote() {
  return useMutation({
    mutationFn: checkoutApi.createQuote,
  });
}
