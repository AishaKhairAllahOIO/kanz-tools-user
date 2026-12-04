import { createElement } from "react";
import type { RouteObject } from "react-router";
import { lazyPage } from "@app/router/lazyRoute";
import { PackagesPage } from "../pages/PackagesPage";
import { PackageDetailsPage } from "../pages/PackageDetailsPage";
import { PACKAGE_PATHS } from "./packages.paths";
import { CUSTOM_PACKAGE_PATHS } from "../custom/routes/custom.paths";

export const packageRoutes: RouteObject[] = [
  { path: PACKAGE_PATHS.list, element: createElement(PackagesPage) },
  { path: CUSTOM_PACKAGE_PATHS.create, ...lazyPage(() => import("../custom/pages/CustomPackageEditorPage"), "CustomPackageEditorPage", { protectedRoute: true }) },
  { path: CUSTOM_PACKAGE_PATHS.edit, ...lazyPage(() => import("../custom/pages/CustomPackageEditorPage"), "CustomPackageEditorPage", { protectedRoute: true }) },
  { path: CUSTOM_PACKAGE_PATHS.details, ...lazyPage(() => import("../custom/pages/CustomPackageDetailsPage"), "CustomPackageDetailsPage", { protectedRoute: true }) },
  { path: PACKAGE_PATHS.details, element: createElement(PackageDetailsPage) },
];
