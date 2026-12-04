export const packagesKeys = {
  all: ["packages"] as const,
  list: () => [...packagesKeys.all, "list"] as const,
  detail: (packageId: string) =>
    [...packagesKeys.all, "detail", packageId] as const,
} as const;
