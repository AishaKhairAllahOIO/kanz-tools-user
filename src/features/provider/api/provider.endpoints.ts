export const PROVIDER_ENDPOINTS = {
  requests: "/publication-requests",
  myRequests: "/publication-requests/mine",
  myUnits: "/units/mine",
  earnings: "/owner/earnings",
  unit: (unitId: string) => `/units/${unitId}`,
  priceReviews: (unitId: string) => `/units/${unitId}/price-reviews`,
} as const;
