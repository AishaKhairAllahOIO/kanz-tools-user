import { create } from "zustand";

interface CartDragState {
  item: { label: string; run: () => void } | null;
  /** True while a finger (touch drag) is hovering over the drop zone. */
  hover: boolean;
  start: (item: { label: string; run: () => void }) => void;
  setHover: (hover: boolean) => void;
  end: () => void;
}

export const useCartDragStore = create<CartDragState>((set) => ({
  item: null,
  hover: false,
  start: (item) => set({ item, hover: false }),
  setHover: (hover) => set({ hover }),
  end: () => set({ item: null, hover: false }),
}));
