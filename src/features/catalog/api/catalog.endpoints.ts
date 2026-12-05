export const CATALOG_ENDPOINTS = {
  units: "/units",
  unit: (unitId: string) => `/units/${unitId}`,
  packages: "/packages",
  package: (packageId: string) => `/packages/${packageId}`,
} as const;
