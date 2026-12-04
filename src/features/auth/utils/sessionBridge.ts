import { configureAxiosAuth } from "@shared/api/AxiosClient";
import { useSessionStore } from "../store/auth.store";

configureAxiosAuth({
  getAccessToken: () =>
    useSessionStore.getState().session?.accessToken ?? null,
  getRefreshToken: () =>
    useSessionStore.getState().session?.refreshToken ?? null,
  onTokensRefreshed: (tokens) =>
    useSessionStore.getState().updateTokens(tokens),
  onAuthFailure: () => useSessionStore.getState().clearSession(),
});
