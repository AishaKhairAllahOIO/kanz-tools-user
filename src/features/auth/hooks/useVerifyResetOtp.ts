import { useMutation } from "@tanstack/react-query";
import { authApi } from "../api/auth.api";
import type { ResetPasswordOtpRequest } from "../types/auth.types";

export function useVerifyResetOtp() {
  return useMutation({
    mutationFn: (payload: ResetPasswordOtpRequest) =>
      authApi.verifyResetOtp(payload),
  });
}
