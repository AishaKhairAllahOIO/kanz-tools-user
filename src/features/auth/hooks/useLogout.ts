import { useMutation, useQueryClient } from "@tanstack/react-query";
import { removePushToken } from "@features/notifications/push/pushClient";
import { authApi } from "../api/auth.api";
import { useSessionStore } from "../store/auth.store";

export function useLogout() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      const refreshToken = useSessionStore.getState().session?.refreshToken;
      if (!refreshToken) {
        throw new Error("Cannot log out because there is no active session.");
      }

      await removePushToken();
      return authApi.logout({ refreshToken });
    },
    onSettled: () => {
      useSessionStore.getState().clearSession();
      queryClient.removeQueries();
    },
  });
}
