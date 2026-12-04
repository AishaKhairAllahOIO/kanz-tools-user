import { createElement } from "react";
import type { RouteObject } from "react-router";
import { CategoryPage } from "../pages/CategoryPage";
import { CATEGORY_PATHS } from "./categories.paths";

export const categoryRoutes: RouteObject[] = [
  { path: CATEGORY_PATHS.details, element: createElement(CategoryPage) },
];
