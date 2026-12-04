import { createElement } from "react";
import { createBrowserRouter } from "react-router";
import { MainLayout } from "../layouts/main-layout/MainLayout";
import { AuthLayout } from "../layouts/auth-layout/AuthLayout";
import { NotFoundPage } from "@shared/components/NotFoundPage";
import { authRoutes } from "@features/auth/routes";
import { landingRoutes } from "@features/landing/routes";
import { LANDING_PATHS } from "@features/landing/routes/landing.paths";
import { packageRoutes } from "@features/catalog/packages/routes";
import { cartRoutes } from "@features/booking/cart/routes";
import { checkoutRoutes } from "@features/booking/checkout/routes";
import { ordersRoutes } from "@features/orders/routes";
import { infoRoutes } from "@features/info/routes";
import { notificationsRoutes } from "@features/notifications/routes";
import { productRoutes } from "@features/catalog/products/routes";
import { categoryRoutes } from "@features/catalog/categories/routes";
import { profileRoutes } from "@features/profile/routes";
import { t } from "@shared/i18n";

export const routeTree = createBrowserRouter([
  {
    element: <AuthLayout />,
    children: authRoutes,
  },
  {
    element: <MainLayout />,
    HydrateFallback: () => createElement("div", { className: "kt-route-fallback", role: "status" }, t("layout:loading")),
    children: [
      ...landingRoutes,
      ...productRoutes,
      ...categoryRoutes,
      ...packageRoutes,
      ...cartRoutes,
      ...checkoutRoutes,
      ...ordersRoutes,
      ...infoRoutes,
      ...notificationsRoutes,
      ...profileRoutes,
      {
        path: "*",
        element: <NotFoundPage backTo={LANDING_PATHS.home} backLabel="Go to home" />,
      },
    ],
  },
]);