export const PAYMENTS_ENDPOINTS = {
  CONFIRM_ONLINE_MOCK: (paymentId: string) =>
    `/payments/${paymentId}/online-mock/confirm`,
} as const;
