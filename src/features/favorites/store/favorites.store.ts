import { create } from "zustand";
import { persist } from "zustand/middleware";
import { toast } from "../../../shared/toast/toast.store";

export type FavoriteKind = "unit" | "package";

interface FavoritesState {
  units: string[];
  packages: string[];
  toggle: (kind: FavoriteKind, id: string) => void;
  clear: () => void;
}

const field = { unit: "units", package: "packages" } as const;

/**
 * Favourites are kept on this device. The backend has no favourites endpoint yet, so this
 * store is the single place to swap for an API-backed implementation later.
 */
export const useFavoritesStore = create<FavoritesState>()(
  persist(
    (set) => ({
      units: [],
      packages: [],
      toggle: (kind, id) =>
        set((state) => {
          const key = field[kind];
          const current = state[key];
          return { [key]: current.includes(id) ? current.filter((item) => item !== id) : [id, ...current] } as Pick<
            FavoritesState,
            "units" | "packages"
          >;
        }),
      clear: () => set({ units: [], packages: [] }),
    }),
    { name: "kanz-tools-user-favorites" },
  ),
);

export function useIsFavorite(kind: FavoriteKind, id: string | undefined): boolean {
  return useFavoritesStore((state) => (id ? state[field[kind]].includes(id) : false));
}

/**
 * Optimistic toggle: the UI flips instantly; if the device cannot persist the change
 * (storage full / blocked) the previous snapshot is restored and the user is told.
 */
export function toggleFavorite(kind: FavoriteKind, id: string): void {
  const { units, packages, toggle } = useFavoritesStore.getState();
  toggle(kind, id);
  try {
    const probe = "kanz-tools-favorites-probe";
    window.localStorage.setItem(probe, "1");
    window.localStorage.removeItem(probe);
  } catch {
    useFavoritesStore.setState({ units, packages });
    toast.error("تعذر حفظ المفضلة على هذا الجهاز.");
  }
}
