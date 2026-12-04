import type { Cart } from "../types/cart.types";

export function cartCount(cart: Cart | undefined): number {
  return (cart?.lines ?? []).reduce((sum, line) => sum + (line.items?.length || 1), 0);
}
