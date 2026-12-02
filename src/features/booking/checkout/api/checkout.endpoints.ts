export const CHECKOUT_ENDPOINTS = {
  QUOTE: "/quotes",
  QUOTE_DETAIL: (quoteId: string) => `/quotes/${quoteId}`,
  CONFIRM: (quoteId: string) => `/quotes/${quoteId}/confirm`,
} as const;
