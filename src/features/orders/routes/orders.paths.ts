import { PROFILE_PATHS } from "@features/profile/routes/profile.paths";

export const ORDERS_PATHS = {
  list: `${PROFILE_PATHS.account}?tab=orders`,
  details: "/orders/:orderId",
} as const;

export const orderDetailsPath = (orderId: string) => ORDERS_PATHS.details.replace(":orderId", orderId);
