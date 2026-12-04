import { useQuery } from "@tanstack/react-query";
import { profileKeys } from "@features/profile";
import { profileApi } from "@features/profile";

export function useAddress(addressId: string) {
  return useQuery({
    queryKey: profileKeys.addresses.detail(addressId),
    queryFn: () => profileApi.getAddress(addressId),
    enabled: Boolean(addressId),
  });
}
