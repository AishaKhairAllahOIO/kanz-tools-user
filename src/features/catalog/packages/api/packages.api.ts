import type { Package } from "../types/package.types";
import { fetchPackage, fetchPackages } from "@features/catalog/api/catalog.api";

export const packagesApiReal = {
  getAll: async (): Promise<Package[]> => fetchPackages(),

  getById: async (packageId: string): Promise<Package> => fetchPackage(packageId),
};
import { selectApi } from "@app/config/selectApi";

export const packagesApi = selectApi(packagesApiReal, () => import("../mock/api.mock").then((m) => m.packagesApiMock));
