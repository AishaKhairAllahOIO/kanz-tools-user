import { createElement } from "react";
import type { RouteObject } from "react-router";
import { ProductsPage } from "../pages/ProductsPage";
import { ProductDetailsPage } from "../pages/ProductDetailsPage";
import { VariantUnitsPage } from "../pages/VariantUnitsPage";
import { UnitDetailsPage } from "../pages/UnitDetailsPage";
import { PRODUCT_PATHS } from "./products.paths";

export const productRoutes: RouteObject[] = [
  { path: PRODUCT_PATHS.list, element: createElement(ProductsPage) },
  { path: PRODUCT_PATHS.details, element: createElement(ProductDetailsPage) },
  { path: PRODUCT_PATHS.variantUnits, element: createElement(VariantUnitsPage) },
  { path: PRODUCT_PATHS.unitDetails, element: createElement(UnitDetailsPage) },
];
