import { useMutation, useQueryClient } from "@tanstack/react-query";
import { profileKeys } from "@features/profile";
import { profileApi } from "@features/profile";
import type { Address } from "@features/profile/types/profile.types";

export function useDeleteAddress() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (addressId: string) => profileApi.deleteAddress(addressId),
    // Optimistic: the card disappears immediately and comes back if the request fails.
    onMutate: async (addressId) => {
      await queryClient.cancelQueries({ queryKey: profileKeys.addresses.list() });
      const snapshot = queryClient.getQueryData<Address[]>(profileKeys.addresses.list());
      if (snapshot) {
        queryClient.setQueryData<Address[]>(
          profileKeys.addresses.list(),
          snapshot.filter((address) => address.id !== addressId),
        );
      }
      return { snapshot };
    },
    onError: (_error, _addressId, context) => {
      if (context?.snapshot) queryClient.setQueryData(profileKeys.addresses.list(), context.snapshot);
    },
    onSettled: async (_result, _error, addressId) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: profileKeys.addresses.list() }),
        queryClient.removeQueries({ queryKey: profileKeys.addresses.detail(addressId) }),
      ]);
    },
  });
}
