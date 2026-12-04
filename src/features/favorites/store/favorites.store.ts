import { create } from "zustand";
import { persist } from "zustand/middleware";
import { toast } from "@shared/hooks/toast.store";
import { t } from "@shared/i18n";

export type FavoriteKind = "unit" | "package";

interface FavoritesState {
  units: string[];
  packages: string[];
  toggle: (kind: FavoriteKind, id: string) => void;
  clear: () => void;
}

const field = { unit: "units", package: "packages" } as const;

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

export function toggleFavorite(kind: FavoriteKind, id: string): void {
  const { units, packages, toggle } = useFavoritesStore.getState();
  toggle(kind, id);
  try {
    const probe = "kanz-tools-favorites-probe";
    window.localStorage.setItem(probe, "1");
    window.localStorage.removeItem(probe);
  } catch {
    useFavoritesStore.setState({ units, packages });
    toast.error(t("favorites:saveFailed"));
  }
}
