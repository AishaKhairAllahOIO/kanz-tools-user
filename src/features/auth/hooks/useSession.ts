import { useSessionStore } from "../store/auth.store";

export function useSession() {
  return useSessionStore((state) => state.session);
}
