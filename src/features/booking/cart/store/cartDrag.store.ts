import { create } from "zustand";

interface CartDragState {
  item: { label: string; run: () => void } | null;
  start: (item: { label: string; run: () => void }) => void;
  end: () => void;
}

export const useCartDragStore = create<CartDragState>((set) => ({
  item: null,
  start: (item) => set({ item }),
  end: () => set({ item: null }),
}));
