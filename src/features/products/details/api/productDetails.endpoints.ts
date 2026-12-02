export const PRODUCT_DETAILS_ENDPOINTS = {
  PRODUCT: (productId: string) => `/products/${productId}`,
  UNITS: "/units",
  UNIT: (unitId: string) => `/units/${unitId}`,
} as const;
