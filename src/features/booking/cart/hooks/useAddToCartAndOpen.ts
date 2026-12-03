import { useNavigate } from "react-router";
import { CART_PATHS } from "../.routes/cart.paths";
import type { CartLineInput } from "../types/cart.types";
import { useAddCartLine } from "./useAddCartLine";

/** Adds a line and opens the cart; guests are sent to login by useAddCartLine. */
export function useAddToCartAndOpen() {
  const navigate = useNavigate();
  const addLine = useAddCartLine();

  return {
    isPending: addLine.isPending,
    isError: addLine.isError,
    add: async (payload: CartLineInput) => {
      try {
        const result = await addLine.mutateAsync(payload);
        if (result) navigate(CART_PATHS.cart);
      } catch {
        /* surfaced through isError */
      }
    },
  };
}
