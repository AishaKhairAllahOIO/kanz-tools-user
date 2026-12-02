export const PROVIDER_ENDPOINTS = {
  PUBLICATION_REQUESTS_MINE: "/publication-requests/mine",
  PUBLICATION_REQUEST_MINE: (requestId: string) =>
    `/publication-requests/mine/${requestId}`,
  OWNER_UNITS_MINE: "/units/mine",
  OWNER_UNIT: (unitId: string) => `/units/${unitId}`,
  OWNER_EARNINGS: "/owner/earnings",
} as const;
