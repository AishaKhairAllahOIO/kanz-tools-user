export const providerKeys = {
  all: ["provider"] as const,
  units: ["provider", "units"] as const,
  unit: (unitId: string) => ["provider", "units", unitId] as const,
  publicationRequests: ["provider", "publication-requests"] as const,
  publicationRequest: (requestId: string) =>
    ["provider", "publication-requests", requestId] as const,
  earnings: ["provider", "earnings"] as const,
} as const;
