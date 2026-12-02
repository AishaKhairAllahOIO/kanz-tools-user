import { useSessionStore } from "./session.store";

export function useSession() {
  return useSessionStore((state) => state.session);
}
