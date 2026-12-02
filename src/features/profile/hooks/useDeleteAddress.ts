import { useMutation, useQueryClient } from "@tanstack/react-query";
import { profileKeys } from "../api/profile.keys";
import { profileApi } from "../api/profile.api";

export function useDeleteAddress() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (addressId: string) => profileApi.deleteAddress(addressId),
    onSuccess: async (_result, addressId) => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: profileKeys.addresses.list(),
        }),
        queryClient.removeQueries({
          queryKey: profileKeys.addresses.detail(addressId),
        }),
      ]);
    },
  });
}
