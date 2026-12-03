import type { RouteObject } from "react-router";
import { lazyPage } from "../../../../app/router/lazyRoute";
import { CART_PATHS } from "./cart.paths";

export const cartRoutes: RouteObject[] = [
  { path: CART_PATHS.cart, ...lazyPage(() => import("../pages/CartPage"), "CartPage", { protectedRoute: true }) },
];
