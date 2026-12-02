export const PROFILE_ENDPOINTS = {
  ME: "/account/me",
  ADDRESSES: "/account/addresses",
  ADDRESS: (addressId: string) => `/account/addresses/${addressId}`,
} as const;
