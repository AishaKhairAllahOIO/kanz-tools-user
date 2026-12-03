import type { RouteObject } from "react-router";
import { lazyPage } from "../../../../app/router/lazyRoute";
import { CHECKOUT_PATHS } from "./checkout.paths";

export const checkoutRoutes: RouteObject[] = [
  { path: CHECKOUT_PATHS.checkout, ...lazyPage(() => import("../pages/CheckoutPage"), "CheckoutPage", { protectedRoute: true }) },
  { path: CHECKOUT_PATHS.success, ...lazyPage(() => import("../pages/CheckoutSuccessPage"), "CheckoutSuccessPage", { protectedRoute: true }) },
];
