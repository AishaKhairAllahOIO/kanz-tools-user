import { useMutation } from "@tanstack/react-query";
import { authApi } from "../api/auth.api";
import { useSessionStore } from "../../core/session/session.store";
import type { LoginRequest } from "../types/auth.types";

export function useLogin() {
  return useMutation({
    mutationFn: (payload: LoginRequest) => authApi.login(payload),
    onSuccess: (session) => useSessionStore.getState().setSession(session),
  });
}
