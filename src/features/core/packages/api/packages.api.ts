import type { Package } from "../../contracts/package.types";
import { fetchPackage, fetchPackages } from "../../api/catalog.real";

export const packagesApiReal = {
  getAll: async (): Promise<Package[]> => fetchPackages(),

  getById: async (packageId: string): Promise<Package> => fetchPackage(packageId),
};
import { USE_MOCK } from "../../../../shared/config/env";
import { packagesApiMock } from "../mock/api.mock";

export const packagesApi = USE_MOCK ? packagesApiMock : packagesApiReal;
