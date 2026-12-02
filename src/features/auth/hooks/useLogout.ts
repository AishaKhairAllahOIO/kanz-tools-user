import { useMutation, useQueryClient } from "@tanstack/react-query";
import { authApi } from "../api/auth.api";
import { useSessionStore } from "../../core/session/session.store";

export function useLogout() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => {
      const refreshToken = useSessionStore.getState().session?.refreshToken;
      if (!refreshToken) {
        throw new Error("Cannot log out because there is no active session.");
      }

      return authApi.logout({ refreshToken });
    },
    onSettled: () => {
      useSessionStore.getState().clearSession();
      queryClient.removeQueries();
    },
  });
}
