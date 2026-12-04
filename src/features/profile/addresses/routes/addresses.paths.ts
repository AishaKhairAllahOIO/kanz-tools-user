import { PROFILE_PATHS } from "@features/profile/routes/profile.paths";

export const ADDRESSES_PATHS = {
  list: `${PROFILE_PATHS.account}?tab=addresses`,
} as const;
