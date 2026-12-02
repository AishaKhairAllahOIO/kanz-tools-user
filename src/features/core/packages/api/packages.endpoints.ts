export const PACKAGES_ENDPOINTS = {
  LIST: "/packages",
  DETAIL: (packageId: string) => `/packages/${packageId}`,
} as const;
