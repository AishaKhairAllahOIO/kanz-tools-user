import { useMutation, useQueryClient } from "@tanstack/react-query";
import { profileKeys } from "../api/profile.keys";
import { profileApi } from "../api/profile.api";
import type { UpdateProfileRequest } from "../types/profile.types";

export function useUpdateMyProfile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: UpdateProfileRequest) => profileApi.updateMe(payload),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: profileKeys.me() });
    },
  });
}
