import type { RouteObject } from "react-router";
import { lazyPage } from "@app/router/lazyRoute";
import { PROFILE_PATHS } from "./profile.paths";

export const profileRoutes: RouteObject[] = [
  { path: PROFILE_PATHS.account, ...lazyPage(() => import("../pages/ProfilePage"), "ProfilePage", { protectedRoute: true }) },
];
