import { createElement } from "react";
import type { RouteObject } from "react-router";
import { LandingPage } from "../pages/LandingPage";
import { LANDING_PATHS } from "./landing.paths";

export const landingRoutes: RouteObject[] = [
  { path: LANDING_PATHS.home, element: createElement(LandingPage) },
];
