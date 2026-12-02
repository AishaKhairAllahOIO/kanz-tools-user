import {
  axiosClient,
  unwrap,
  unwrapList,
} from "../../../shared/api/axiosClient";
import { USE_MOCK } from "../../../shared/config/env";
import type {
  ApiListSuccess,
  ApiSuccess,
  CursorMeta,
  CursorPaginated,
} from "../../../shared/api/api.types";
import { PROVIDER_ENDPOINTS } from "./provider.endpoints";
import type { CatalogUnit } from "../../core/contracts/product.types";
import type {
  OwnerEarnings,
  PublicationRequest,
} from "../types/provider.types";
import { providerApiMock } from "../mock/api.mock";

export const providerApiReal = {
  getMyPublicationRequests: async (): Promise<CursorPaginated<PublicationRequest>> =>
    unwrapList(
      await axiosClient.get<ApiListSuccess<PublicationRequest, CursorMeta>>(
        PROVIDER_ENDPOINTS.PUBLICATION_REQUESTS_MINE,
      ),
    ),

  getMyPublicationRequest: async (requestId: string): Promise<PublicationRequest> =>
    unwrap(
      await axiosClient.get<ApiSuccess<PublicationRequest>>(
        PROVIDER_ENDPOINTS.PUBLICATION_REQUEST_MINE(requestId),
      ),
    ),

  listMyUnits: async (): Promise<CursorPaginated<CatalogUnit>> =>
    unwrapList(
      await axiosClient.get<ApiListSuccess<CatalogUnit, CursorMeta>>(
        PROVIDER_ENDPOINTS.OWNER_UNITS_MINE,
      ),
    ),

  getUnit: async (unitId: string): Promise<CatalogUnit> =>
    unwrap(
      await axiosClient.get<ApiSuccess<CatalogUnit>>(
        PROVIDER_ENDPOINTS.OWNER_UNIT(unitId),
      ),
    ),

  retireMyUnit: async (unitId: string): Promise<unknown> =>
    unwrap(
      await axiosClient.delete<ApiSuccess<unknown>>(
        PROVIDER_ENDPOINTS.OWNER_UNIT(unitId),
      ),
    ),

  getOwnerEarnings: async (): Promise<OwnerEarnings> =>
    unwrap(
      await axiosClient.get<ApiSuccess<OwnerEarnings>>(
        PROVIDER_ENDPOINTS.OWNER_EARNINGS,
      ),
    ),
};

export const providerApi = USE_MOCK ? providerApiMock : providerApiReal;
