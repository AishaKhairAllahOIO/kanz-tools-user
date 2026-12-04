import { create } from "zustand";
import { persist } from "zustand/middleware";

interface CartPeriodState {
  start: string | null;
  end: string | null;
  /** The client picked the period (otherwise the cart holds only a placeholder the backend requires). */
  chosen: boolean;
  setPeriod: (start: string, end: string) => void;
}

export const useCartPeriodStore = create<CartPeriodState>()(
  persist(
    (set) => ({ start: null, end: null, chosen: false, setPeriod: (start, end) => set({ start, end, chosen: true }) }),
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

export function getCartPeriod(): { start: string; end: string } {
  const { start, end } = useCartPeriodStore.getState();
  if (start && end && new Date(start).getTime() > Date.now() && new Date(end) > new Date(start)) {
    return { start, end };
  }
  return defaultPeriod();
}

/** The period the client explicitly chose, or null while it is still unset. */
export function getChosenPeriod(): { start: string; end: string } | null {
  const { start, end, chosen } = useCartPeriodStore.getState();
  return chosen && start && end && new Date(start).getTime() > Date.now() && new Date(end) > new Date(start) ? { start, end } : null;
}

/**
 * The backend requires a period when adding to the cart, but the client picks it later. Until then items carry
 * this placeholder window ~10 years out: nothing is ever booked there and the UI treats it as "no period yet".
 */
const PLACEHOLDER_YEAR = 2036;

/** `slot` spaces placeholders one day apart so two adds never overlap inside the same cart (the backend rejects overlaps). */
export function placeholderPeriod(slot = 0, yearShift = 0): { start: string; end: string } {
  return {
    start: new Date(Date.UTC(PLACEHOLDER_YEAR + yearShift, 0, 1 + slot, 9, 0, 0)).toISOString(),
    end: new Date(Date.UTC(PLACEHOLDER_YEAR + yearShift, 0, 2 + slot, 9, 0, 0)).toISOString(),
  };
}

export function isPlaceholderPeriod(start?: string | null): boolean {
  return Boolean(start) && new Date(start as string).getUTCFullYear() >= PLACEHOLDER_YEAR;
}
