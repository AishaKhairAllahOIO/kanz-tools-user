import { useQuery } from "@tanstack/react-query";
import { profileKeys } from "@features/profile";
import { profileApi } from "@features/profile";

export function useAddresses() {
  return useQuery({
    queryKey: profileKeys.addresses.list(),
    queryFn: profileApi.getAddresses,
  });
}
