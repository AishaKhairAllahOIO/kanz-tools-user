import type { RouteObject } from "react-router";
import { lazyPage } from "../../../app/router/lazyRoute";
import { NOTIFICATIONS_PATHS } from "./notifications.paths";

export const notificationsRoutes: RouteObject[] = [
  { path: NOTIFICATIONS_PATHS.list, ...lazyPage(() => import("../pages/NotificationsPage"), "NotificationsPage", { protectedRoute: true }) },
];
