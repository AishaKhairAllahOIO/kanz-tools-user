import type { Cart } from "../types/cart.types";

/** Tools in the cart; a package line without expanded items still counts as one. */
export function cartCount(cart: Cart | undefined): number {
  return (cart?.lines ?? []).reduce((sum, line) => sum + (line.items?.length || 1), 0);
}
