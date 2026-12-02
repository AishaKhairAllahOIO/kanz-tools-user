import { useMutation, useQueryClient } from "@tanstack/react-query";
import { profileKeys } from "../api/profile.keys";
import { profileApi } from "../api/profile.api";
import type { AddressUpdate } from "../types/profile.types";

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
