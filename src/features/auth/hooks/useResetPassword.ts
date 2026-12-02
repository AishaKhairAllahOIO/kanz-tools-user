import { useMutation } from "@tanstack/react-query";
import { authApi } from "../api/auth.api";
import type { ResetPasswordRequest } from "../types/auth.types";

export function useResetPassword() {
  return useMutation({
    mutationFn: (payload: ResetPasswordRequest) =>
      authApi.resetPassword(payload),
  });
}
