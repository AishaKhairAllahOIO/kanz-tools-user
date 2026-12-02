import { axiosClient, unwrap } from "../../../../shared/api/axiosClient";
import type { ApiSuccess } from "../../../../shared/api/api.types";
import type { Package } from "../../contracts/package.types";
import { PACKAGES_ENDPOINTS } from "./packages.endpoints";

export const packagesApiReal = {
  getAll: async (): Promise<Package[]> =>
    unwrap(
      await axiosClient.get<ApiSuccess<Package[]>>(PACKAGES_ENDPOINTS.LIST),
    ),

  getById: async (packageId: string): Promise<Package> =>
    unwrap(
      await axiosClient.get<ApiSuccess<Package>>(
        PACKAGES_ENDPOINTS.DETAIL(packageId),
      ),
    ),
};
import { USE_MOCK } from "../../../../shared/config/env";
import { packagesApiMock } from "../mock/api.mock";

export const packagesApi = USE_MOCK ? packagesApiMock : packagesApiReal;
