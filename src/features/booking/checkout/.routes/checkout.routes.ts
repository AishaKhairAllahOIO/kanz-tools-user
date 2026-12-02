import { createElement } from "react";
import type { RouteObject } from "react-router";
import { CheckoutPage } from "../pages/CheckoutPage";
import { CheckoutSuccessPage } from "../pages/CheckoutSuccessPage";
import { ProtectedRoute } from "../../../../app/router/guard/ProtectedRoute";
import { CHECKOUT_PATHS } from "./checkout.paths";

export const checkoutRoutes: RouteObject[] = [
  {
    path: CHECKOUT_PATHS.checkout,
    element: createElement(ProtectedRoute, null, createElement(CheckoutPage)),
  },
  {
    path: CHECKOUT_PATHS.success,
    element: createElement(ProtectedRoute, null, createElement(CheckoutSuccessPage)),
  },
];
