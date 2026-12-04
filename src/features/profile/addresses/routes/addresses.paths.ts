import { PROFILE_PATHS } from "@features/profile/routes";

export const ADDRESSES_PATHS = {
  list: `${PROFILE_PATHS.account}?tab=addresses`,
} as const;
