import { createElement } from "react";
import { createBrowserRouter } from "react-router";
import { MainLayout } from "../layouts/main-layout/MainLayout";
import { AuthLayout } from "../layouts/auth-layout/AuthLayout";
import { NotFoundPage } from "../../shared/components/NotFoundPage";
import { authRoutes } from "../../features/auth/.routes/auth.routes";
import { landingRoutes } from "../../features/landing/.routes/landing.routes";
import { LANDING_PATHS } from "../../features/landing/.routes/landing.paths";
import { packageRoutes } from "../../features/core/packages/.routes/packages.routes";
import { cartRoutes } from "../../features/booking/cart/.routes/cart.routes";
import { checkoutRoutes } from "../../features/booking/checkout/.routes/checkout.routes";
import { ordersRoutes } from "../../features/orders/.routes/orders.routes";
import { infoRoutes } from "../../features/info/.routes/info.routes";
import { notificationsRoutes } from "../../features/notifications/.routes/notifications.routes";
import { productRoutes } from "../../features/products/.routes/products.routes";
import { categoryRoutes } from "../../features/core/categories/.routes/categories.routes";
import { favoritesRoutes } from "../../features/favorites/.routes/favorites.routes";
import { profileRoutes } from "../../features/profile/.routes/profile.routes";

export const routeTree = createBrowserRouter([
  {
    element: <AuthLayout />,
    children: authRoutes,
  },
  {
    element: <MainLayout />,
    HydrateFallback: () => createElement("div", { className: "kt-route-fallback", role: "status" }, "جارٍ التحميل…"),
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
      ...favoritesRoutes,
      ...profileRoutes,
      {
        path: "*",
        element: <NotFoundPage backTo={LANDING_PATHS.home} backLabel="Go to home" />,
      },
    ],
  },
]);