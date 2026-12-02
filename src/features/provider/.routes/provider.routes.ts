import { createElement } from "react";
import type { RouteObject } from "react-router";
import { ProtectedRoute } from "../../../app/router/guard/ProtectedRoute";
import { ProviderPage } from "../pages/ProviderPage";
import { PROVIDER_PATHS } from "./provider.paths";

export const providerRoutes: RouteObject[] = [
  {
    path: PROVIDER_PATHS.root,
    element: createElement(ProtectedRoute, null, createElement(ProviderPage)),
  },
  {
    path: PROVIDER_PATHS.units,
    element: createElement(ProtectedRoute, null, createElement(ProviderPage)),
  },
  {
    path: PROVIDER_PATHS.unitDetails,
    element: createElement(ProtectedRoute, null, createElement(ProviderPage)),
  },
  {
    path: PROVIDER_PATHS.earnings,
    element: createElement(ProtectedRoute, null, createElement(ProviderPage)),
  },
  {
    path: PROVIDER_PATHS.publicationRequests,
    element: createElement(ProtectedRoute, null, createElement(ProviderPage)),
  },
];
