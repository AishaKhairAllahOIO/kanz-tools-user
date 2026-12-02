import { useMutation } from "@tanstack/react-query";
import { authApi } from "../api/auth.api";
import type { ResendOtpRequest } from "../types/auth.types";

export function useResendOtp() {
  return useMutation({
    mutationFn: (payload: ResendOtpRequest) => authApi.resendOtp(payload),
  });
}
