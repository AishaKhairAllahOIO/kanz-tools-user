import { createElement } from "react";
import type { RouteObject } from "react-router";
import { CartPage } from "../pages/CartPage";
import { ProtectedRoute } from "../../../../app/router/guard/ProtectedRoute";
import { CART_PATHS } from "./cart.paths";

export const cartRoutes: RouteObject[] = [
  {
    path: CART_PATHS.cart,
    element: createElement(ProtectedRoute, null, createElement(CartPage)),
  },
];
