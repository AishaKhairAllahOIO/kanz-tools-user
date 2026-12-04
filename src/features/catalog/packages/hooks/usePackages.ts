import { useQuery } from "@tanstack/react-query";
import { packagesKeys } from "../api/packages.keys";
import { packagesApi } from "../api/packages.api";

export function usePackages(enabled = true) {
  return useQuery({
    queryKey: packagesKeys.list(),
    queryFn: packagesApi.getAll,
    enabled,
  });
}
