import { createElement } from "react";
import type { RouteObject } from "react-router";
import { PackagesPage } from "../pages/PackagesPage";
import { PackageDetailsPage } from "../pages/PackageDetailsPage";
import { PACKAGE_PATHS } from "./packages.paths";

export const packageRoutes: RouteObject[] = [
  { path: PACKAGE_PATHS.list, element: createElement(PackagesPage) },
  { path: PACKAGE_PATHS.details, element: createElement(PackageDetailsPage) },
];
