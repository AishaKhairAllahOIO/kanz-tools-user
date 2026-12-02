import { createBrowserRouter } from "react-router";
import { MainLayout } from "../layouts/main-layout/MainLayout";
import { AuthLayout } from "../layouts/auth-layout/AuthLayout";
import { NotFoundPage } from "../../shared/components/NotFoundPage";
import { authRoutes } from "../../features/auth/.routes/auth.routes";
import { landingRoutes } from "../../features/landing/.routes/landing.routes";
import { LANDING_PATHS } from "../../features/landing/.routes/landing.paths";
import { categoryRoutes } from "../../features/core/categories/.routes/categories.routes";
import { productRoutes } from "../../features/products/.routes/products.routes";
import { packageRoutes } from "../../features/core/packages/.routes/packages.routes";
import { cartRoutes } from "../../features/booking/cart/.routes/cart.routes";
import { checkoutRoutes } from "../../features/booking/checkout/.routes/checkout.routes";
import { orderRoutes } from "../../features/orders/.routes/orders.routes";
import { profileRoutes } from "../../features/profile/.routes/profile.routes";
import { providerRoutes } from "../../features/provider/.routes/provider.routes";

export const routeTree = createBrowserRouter([
  {
    element: <AuthLayout />,
    children: authRoutes,
  },
  {
    element: <MainLayout />,
    children: [
      ...landingRoutes,
      ...categoryRoutes,
      ...productRoutes,
      ...packageRoutes,
      ...cartRoutes,
      ...checkoutRoutes,
      ...orderRoutes,
      ...profileRoutes,
      ...providerRoutes,
      {
        path: "*",
        element: <NotFoundPage backTo={LANDING_PATHS.home} backLabel="Go to home" />,
      },
    ],
  },
]);