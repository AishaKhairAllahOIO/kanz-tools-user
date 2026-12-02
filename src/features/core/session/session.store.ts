import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { AuthSession } from "../../auth/types/auth.types";
import type { AuthTokens } from "../../../shared/api/axiosClient";

interface SessionState {
  session: AuthSession | null;
  resetToken: string | null;
  setSession: (session: AuthSession) => void;
  updateTokens: (tokens: AuthTokens) => void;
  clearSession: () => void;
  setResetToken: (resetToken: string) => void;
  clearResetToken: () => void;
}

export const useSessionStore = create<SessionState>()(
  persist(
    (set) => ({
      session: null,
      resetToken: null,
      setSession: (session) => set({ session }),
      updateTokens: (tokens) =>
        set((state) => ({
          session: state.session
            ? { ...state.session, ...tokens }
            : null,
        })),
      clearSession: () => set({ session: null }),
      setResetToken: (resetToken) => set({ resetToken }),
      clearResetToken: () => set({ resetToken: null }),
    }),
    {
      name: "kanz-tools-user-session",
      partialize: (state) => ({ session: state.session }),
    },
  ),
);
