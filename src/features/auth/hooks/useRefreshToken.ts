import { useMutation } from "@tanstack/react-query";
import { authApi } from "../api/auth.api";
import { useSessionStore } from "../../core/session/session.store";
import type { RefreshTokenRequest } from "../types/auth.types";

export function useRefreshToken() {
  return useMutation({
    mutationFn: (payload: RefreshTokenRequest) =>
      authApi.refreshToken(payload),
    onSuccess: (session) => useSessionStore.getState().setSession(session),
  });
}
