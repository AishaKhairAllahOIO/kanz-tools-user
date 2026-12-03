import { PROFILE_PATHS } from "../../profile/.routes/profile.paths";

export const ORDERS_PATHS = {
  /** The orders list lives in the profile "طلباتي" tab. */
  list: `${PROFILE_PATHS.account}?tab=orders`,
  details: "/orders/:orderId",
} as const;

export const orderDetailsPath = (orderId: string) => ORDERS_PATHS.details.replace(":orderId", orderId);
