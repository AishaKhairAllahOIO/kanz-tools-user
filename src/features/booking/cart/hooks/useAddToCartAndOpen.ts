import type { CartLineInput } from "../types/cart.types";
import { useAddCartLine } from "./useAddCartLine";

/**
 * Adds a line to the cart and stays on the current page (success toast + header badge confirm it).
 * Every add entry point (card button, drag & drop, detail pages) behaves the same; the user opens the cart themselves.
 * The name is kept for existing call sites.
 */
export function useAddToCartAndOpen() {
  const addLine = useAddCartLine();

  return {
    isPending: addLine.isPending,
    isError: addLine.isError,
    add: async (payload: CartLineInput) => {
      try {
        await addLine.mutateAsync(payload);
      } catch {
        return;
      }
    },
  };
}
