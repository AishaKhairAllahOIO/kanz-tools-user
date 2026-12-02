import { useQuery } from "@tanstack/react-query";
import { packagesKeys } from "../api/packages.keys";
import { packagesApi } from "../api/packages.api";

export function usePackages() {
  return useQuery({
    queryKey: packagesKeys.list(),
    queryFn: packagesApi.getAll,
  });
}
