export const CUSTOM_PACKAGE_PATHS = {
  create: "/packages/custom/new",
  details: "/packages/custom/:packageId",
  edit: "/packages/custom/:packageId/edit",
} as const;

export const customPackageEditPath = (packageId: string) => CUSTOM_PACKAGE_PATHS.edit.replace(":packageId", packageId);
export const customPackageDetailsPath = (packageId: string) => CUSTOM_PACKAGE_PATHS.details.replace(":packageId", packageId);
