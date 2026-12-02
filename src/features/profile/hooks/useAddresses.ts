import { useQuery } from "@tanstack/react-query";
import { profileKeys } from "../api/profile.keys";
import { profileApi } from "../api/profile.api";

export function useAddresses() {
  return useQuery({
    queryKey: profileKeys.addresses.list(),
    queryFn: profileApi.getAddresses,
  });
}
