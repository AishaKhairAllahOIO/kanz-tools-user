import { useQuery } from "@tanstack/react-query";
import { providerApi } from "../api/provider.api";
import { providerKeys } from "../api/provider.keys";

export function useOwnerEarnings() {
  return useQuery({
    queryKey: providerKeys.earnings,
    queryFn: providerApi.getOwnerEarnings,
  });
}
