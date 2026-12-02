import { createElement } from "react";
import type { RouteObject } from "react-router";
import { ProfilePage } from "../pages/ProfilePage";
import { AddressesPage } from "../pages/AddressesPage";
import { AddressDetailsPage } from "../pages/AddressDetailsPage";
import { ProtectedRoute } from "../../../app/router/guard/ProtectedRoute";
import { PROFILE_PATHS } from "./profile.paths";

export const profileRoutes: RouteObject[] = [
  {
    path: PROFILE_PATHS.account,
    element: createElement(ProtectedRoute, null, createElement(ProfilePage)),
  },
  {
    path: PROFILE_PATHS.addresses,
    element: createElement(ProtectedRoute, null, createElement(AddressesPage)),
  },
  {
    path: PROFILE_PATHS.addressDetails,
    element: createElement(ProtectedRoute, null, createElement(AddressDetailsPage)),
  },
];
