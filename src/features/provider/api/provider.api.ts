import { axiosClient, unwrap } from "@shared/api/AxiosClient";
import type { ApiSuccess } from "@shared/api/api.types";
import { USE_MOCK } from "@app/config/app.config";
import type { CreatePublicationInput, OwnUnit, OwnerEarnings, PublicationRequest } from "../types/provider.types";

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
};
