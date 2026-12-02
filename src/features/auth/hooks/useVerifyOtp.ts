import { useMutation } from "@tanstack/react-query";
import { authApi } from "../api/auth.api";
import { useSessionStore } from "../../core/session/session.store";
import type { VerifyOtpRequest } from "../types/auth.types";

export function useVerifyOtp() {
  return useMutation({
    mutationFn: (payload: VerifyOtpRequest) => authApi.verifyOtp(payload),
    onSuccess: (session) => useSessionStore.getState().setSession(session),
  });
}
