import { useMutation, useQueryClient } from "@tanstack/react-query";
import { removePushToken } from "@features/notifications/push/pushClient";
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
      // Loaded on demand so zod (pulled in by the auth schemas) stays out of the first-load bundle.
      const { authApi } = await import("../api/auth.api");
      return authApi.logout({ refreshToken });
    },
    onSettled: () => {
      useSessionStore.getState().clearSession();
      queryClient.removeQueries();
    },
  });
}
