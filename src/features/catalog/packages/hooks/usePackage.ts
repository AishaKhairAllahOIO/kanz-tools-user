import { useQuery } from "@tanstack/react-query";
import { packagesKeys } from "../api/packages.keys";
import { packagesApi } from "../api/packages.api";
import { customPackagesApi } from "../custom/api/customPackages.api";
import type { Package } from "../types/package.types";

export function usePackage(packageId: string, custom = false) {
  return useQuery({
    queryKey: custom ? [...packagesKeys.all, "custom-detail", packageId] : packagesKeys.detail(packageId),
    queryFn: async (): Promise<Package> => {
      if (!custom) return packagesApi.getById(packageId);
      const mine = await customPackagesApi.get(packageId);
      return { id: mine.id, name: mine.name, description: mine.description ?? undefined, items: mine.items } as unknown as Package;
    },
    enabled: Boolean(packageId),
  });
}
