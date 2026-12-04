import { axiosClient, unwrap } from "@shared/api/AxiosClient";
import type { ApiSuccess } from "@shared/api/api.types";
import { USE_MOCK } from "@app/config/app.config";
import type { ConditionGrade, CreatePublicationInput, OwnUnit, OwnerEarnings, PublicationRequest } from "../types/provider.types";

interface Page<T> {
  items: T[];
  nextCursor?: string | null;
}

export const providerApi = {
  listRequests: async (): Promise<PublicationRequest[]> =>
    unwrap(await axiosClient.get<ApiSuccess<Page<PublicationRequest>>>("/publication-requests/mine", { params: { pageSize: 50 } })).items ?? [],

  createRequest: async (input: CreatePublicationInput): Promise<PublicationRequest> =>
    unwrap(await axiosClient.post<ApiSuccess<PublicationRequest>>("/publication-requests", input)),

  listMyUnits: async (): Promise<OwnUnit[]> => {
    if (USE_MOCK) return [];
    const page = unwrap(await axiosClient.get<ApiSuccess<Page<OwnUnit>>>("/units/mine"));
    return page.items ?? [];
  },

  getEarnings: async (): Promise<OwnerEarnings> =>
    unwrap(await axiosClient.get<ApiSuccess<OwnerEarnings>>("/owner/earnings", { params: { pageSize: 5 } })),

  /** Only before the tool reaches the company; the backend resets the approval so it is reviewed again. */
  updateUnit: async (unitId: string, input: { title?: string; description?: string; conditionGrade?: ConditionGrade }): Promise<OwnUnit> =>
    unwrap(await axiosClient.patch<ApiSuccess<OwnUnit>>(`/units/${unitId}`, input)),

  /** Soft removal: the unit becomes RETIRED. Refused while it has active bookings or is in company custody. */
  retireUnit: async (unitId: string): Promise<{ retired: boolean }> =>
    unwrap(await axiosClient.delete<ApiSuccess<{ retired: boolean }>>(`/units/${unitId}`)),

  requestPriceChange: async (unitId: string, requestedPrice: number): Promise<unknown> =>
    unwrap(await axiosClient.post<ApiSuccess<unknown>>(`/units/${unitId}/price-reviews`, { requestedPrice })),
};
