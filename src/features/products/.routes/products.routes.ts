import { createElement } from "react";
import type { RouteObject } from "react-router";
import { ProductsPage } from "../list/pages/ProductsPage";
import { ProductDetailsPage } from "../details/pages/ProductDetailsPage";
import { VariantUnitsPage } from "../details/pages/VariantUnitsPage";
import { UnitDetailsPage } from "../details/pages/UnitDetailsPage";
import { PRODUCT_PATHS } from "./products.paths";

export const productRoutes: RouteObject[] = [
  { path: PRODUCT_PATHS.list, element: createElement(ProductsPage) },
  { path: PRODUCT_PATHS.details, element: createElement(ProductDetailsPage) },
  { path: PRODUCT_PATHS.variantUnits, element: createElement(VariantUnitsPage) },
  { path: PRODUCT_PATHS.unitDetails, element: createElement(UnitDetailsPage) },
];
