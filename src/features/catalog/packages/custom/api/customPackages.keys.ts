export const customPackagesKeys = {
  all: ["custom-packages"] as const,
  list: () => [...customPackagesKeys.all, "list"] as const,
  detail: (packageId: string) => [...customPackagesKeys.all, "detail", packageId] as const,
};
