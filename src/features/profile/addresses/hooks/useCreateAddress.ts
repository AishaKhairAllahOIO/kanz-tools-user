import { useMutation, useQueryClient } from "@tanstack/react-query";
import { profileKeys } from "@features/profile";
import { profileApi } from "@features/profile";
import type { AddressInput } from "@features/profile";

export function useCreateAddress() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: AddressInput) => profileApi.createAddress(payload),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: profileKeys.addresses.all,
      });
    },
  });
}
