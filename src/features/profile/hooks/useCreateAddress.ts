import { useMutation, useQueryClient } from "@tanstack/react-query";
import { profileKeys } from "../api/profile.keys";
import { profileApi } from "../api/profile.api";
import type { AddressInput } from "../types/profile.types";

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
