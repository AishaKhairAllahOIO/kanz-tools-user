import { create } from "zustand";
import { persist } from "zustand/middleware";

/** One rental period for the whole cart. The backend stores it per cart line, so the app applies it to every line. */
interface CartPeriodState {
  start: string | null;
  end: string | null;
  setPeriod: (start: string, end: string) => void;
}

export const useCartPeriodStore = create<CartPeriodState>()(
  persist(
    (set) => ({ start: null, end: null, setPeriod: (start, end) => set({ start, end }) }),
    { name: "kanz.cart-period" },
  ),
);

function defaultPeriod(): { start: string; end: string } {
  const start = new Date();
  start.setDate(start.getDate() + 1);
  start.setHours(9, 0, 0, 0);
  const end = new Date(start);
  end.setDate(end.getDate() + 2);
  return { start: start.toISOString(), end: end.toISOString() };
}

/** The saved period, or tomorrow 09:00 for two days when none is saved (or the saved one has already started). */
export function getCartPeriod(): { start: string; end: string } {
  const { start, end } = useCartPeriodStore.getState();
  if (start && end && new Date(start).getTime() > Date.now() && new Date(end) > new Date(start)) {
    return { start, end };
  }
  return defaultPeriod();
}
