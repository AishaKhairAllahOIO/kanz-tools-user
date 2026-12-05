import { selectApi } from "@app/config/selectApi";
import { axiosClient, unwrap } from "@shared/api/AxiosClient";
import type { ApiSuccess } from "@shared/api/api.types";
import { PROVIDER_ENDPOINTS } from "./provider.endpoints";
import type { ConditionGrade, CreatePublicationInput, OwnUnit, OwnerEarnings, PublicationRequest } from "../types/provider.types";

interface Page<T> {
  items: T[];
  nextCursor?: string | null;
}

const providerApiReal = {
  listRequests: async (): Promise<PublicationRequest[]> =>
    unwrap(await axiosClient.get<ApiSuccess<Page<PublicationRequest>>>(PROVIDER_ENDPOINTS.myRequests, { params: { pageSize: 50 } })).items ?? [],

  createRequest: async (input: CreatePublicationInput): Promise<PublicationRequest> =>
    unwrap(await axiosClient.post<ApiSuccess<PublicationRequest>>(PROVIDER_ENDPOINTS.requests, input)),

  listMyUnits: async (): Promise<OwnUnit[]> => {
    const page = unwrap(await axiosClient.get<ApiSuccess<Page<OwnUnit>>>(PROVIDER_ENDPOINTS.myUnits));
    return page.items ?? [];
  },

  getEarnings: async (): Promise<OwnerEarnings> =>
    unwrap(await axiosClient.get<ApiSuccess<OwnerEarnings>>(PROVIDER_ENDPOINTS.earnings, { params: { pageSize: 5 } })),

  /** Only before the tool reaches the company; the backend resets the approval so it is reviewed again. */
  updateUnit: async (unitId: string, input: { title?: string; description?: string; conditionGrade?: ConditionGrade }): Promise<OwnUnit> =>
    unwrap(await axiosClient.patch<ApiSuccess<OwnUnit>>(PROVIDER_ENDPOINTS.unit(unitId), input)),

  /** Soft removal: the unit becomes RETIRED. Refused while it has active bookings or is in company custody. */
  retireUnit: async (unitId: string): Promise<{ retired: boolean }> =>
    unwrap(await axiosClient.delete<ApiSuccess<{ retired: boolean }>>(PROVIDER_ENDPOINTS.unit(unitId))),

  requestPriceChange: async (unitId: string, requestedPrice: number): Promise<unknown> =>
    unwrap(await axiosClient.post<ApiSuccess<unknown>>(PROVIDER_ENDPOINTS.priceReviews(unitId), { requestedPrice })),
};

export const providerApi = selectApi(providerApiReal, () => import("@mock/api").then((m) => m.providerMock));
