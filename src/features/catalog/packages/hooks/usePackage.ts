import { useQuery } from "@tanstack/react-query";
import { packagesKeys } from "../api/packages.keys";
import { packagesApi } from "../api/packages.api";

export function usePackage(packageId: string) {
  return useQuery({
    queryKey: packagesKeys.detail(packageId),
    queryFn: () => packagesApi.getById(packageId),
    enabled: Boolean(packageId),
  });
}
