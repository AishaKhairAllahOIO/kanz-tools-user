import type { Package } from "../types/package.types";
import { fetchPackage, fetchPackages } from "@features/catalog";

export const packagesApiReal = {
  getAll: async (): Promise<Package[]> => fetchPackages(),

  getById: async (packageId: string): Promise<Package> => fetchPackage(packageId),
};
import { USE_MOCK } from "@app/config/app.config";
import { packagesApiMock } from "../mock/api.mock";

export const packagesApi = USE_MOCK ? packagesApiMock : packagesApiReal;
