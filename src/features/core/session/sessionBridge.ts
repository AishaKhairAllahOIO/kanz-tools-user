import { configureAxiosAuth } from "../../../shared/api/axiosClient";
import { useSessionStore } from "./session.store";

configureAxiosAuth({
  getAccessToken: () =>
    useSessionStore.getState().session?.accessToken ?? null,
  getRefreshToken: () =>
    useSessionStore.getState().session?.refreshToken ?? null,
  onTokensRefreshed: (tokens) =>
    useSessionStore.getState().updateTokens(tokens),
  onAuthFailure: () => useSessionStore.getState().clearSession(),
});
