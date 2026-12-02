export const CART_ENDPOINTS = {
  CURRENT: "/cart",
  UPDATE: "/cart",
  PACKAGES: "/cart/packages",
  ITEMS: "/cart/items",
  ITEM: (itemId: string) => `/cart/items/${itemId}`,
} as const;
