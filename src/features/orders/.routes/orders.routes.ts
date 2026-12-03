import type { RouteObject } from "react-router";
import { lazyPage } from "../../../app/router/lazyRoute";
import { ORDERS_PATHS } from "./orders.paths";

export const ordersRoutes: RouteObject[] = [
  { path: ORDERS_PATHS.list, ...lazyPage(() => import("../pages/OrdersPage"), "OrdersPage", { protectedRoute: true }) },
  { path: ORDERS_PATHS.details, ...lazyPage(() => import("../pages/OrderDetailPage"), "OrderDetailPage", { protectedRoute: true }) },
];
