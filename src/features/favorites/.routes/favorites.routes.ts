import type { RouteObject } from "react-router";
import { lazyPage } from "../../../app/router/lazyRoute";
import { FAVORITES_PATHS } from "./favorites.paths";

export const favoritesRoutes: RouteObject[] = [
  { path: FAVORITES_PATHS.list, ...lazyPage(() => import("../pages/FavoritesPage"), "FavoritesPage") },
];
