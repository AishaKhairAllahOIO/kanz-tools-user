import { createElement } from "react";
import type { RouteObject } from "react-router";
import { OrdersPage } from "../pages/OrdersPage";
import { OrderDetailsPage } from "../pages/OrderDetailsPage";
import { ProtectedRoute } from "../../../app/router/guard/ProtectedRoute";
import { ORDER_PATHS } from "./orders.paths";

export const orderRoutes: RouteObject[] = [
  {
    path: ORDER_PATHS.list,
    element: createElement(ProtectedRoute, null, createElement(OrdersPage)),
  },
  {
    path: ORDER_PATHS.details,
    element: createElement(ProtectedRoute, null, createElement(OrderDetailsPage)),
  },
];
