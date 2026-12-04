import { useMutation, useQueryClient } from "@tanstack/react-query";
import { profileKeys } from "@features/profile";
import { profileApi } from "@features/profile";
import type { AddressUpdate } from "@features/profile";

export function useUpdateAddress() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (variables: { addressId: string; payload: AddressUpdate }) =>
      profileApi.updateAddress(variables),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: profileKeys.addresses.all,
      });
    },
  });
}
