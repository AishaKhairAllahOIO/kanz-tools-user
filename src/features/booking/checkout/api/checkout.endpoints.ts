export const CHECKOUT_ENDPOINTS = {
  QUOTE: "/quotes",
  CONFIRM: (quoteId: string) => `/quotes/${quoteId}/confirm`,
} as const;
