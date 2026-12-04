import type { RouteObject } from "react-router";
import { lazyPage } from "@app/router/lazyRoute";
import { INFO_PATHS } from "./info.paths";

const load = () => import("../pages/InfoPages");

export const infoRoutes: RouteObject[] = [
  { path: INFO_PATHS.faq, ...lazyPage(load, "FaqPage") },
  { path: INFO_PATHS.help, ...lazyPage(load, "HelpPage") },
  { path: INFO_PATHS.privacy, ...lazyPage(load, "PrivacyPage") },
  { path: INFO_PATHS.terms, ...lazyPage(load, "TermsPage") },
  { path: INFO_PATHS.refund, ...lazyPage(load, "RefundPage") },
];
