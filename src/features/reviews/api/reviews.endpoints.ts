export const REVIEWS_ENDPOINTS = {
  forUnit: (unitId: string) => `/units/${unitId}/reviews`,
  mine: "/account/reviews",
  create: (orderId: string, orderItemId: string) => `/orders/${orderId}/items/${orderItemId}/reviews`,
} as const;
