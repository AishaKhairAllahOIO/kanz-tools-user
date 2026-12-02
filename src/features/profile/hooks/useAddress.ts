import { useQuery } from "@tanstack/react-query";
import { profileKeys } from "../api/profile.keys";
import { profileApi } from "../api/profile.api";

export function useAddress(addressId: string) {
  return useQuery({
    queryKey: profileKeys.addresses.detail(addressId),
    queryFn: () => profileApi.getAddress(addressId),
    enabled: Boolean(addressId),
  });
}
