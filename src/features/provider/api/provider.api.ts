import { axiosClient, unwrap } from "../../../shared/api/axiosClient";
import type { ApiSuccess } from "../../../shared/api/api.types";

export type PublicationStatus = "PENDING" | "APPROVED" | "REJECTED";
export type ConditionGrade = "EXCELLENT" | "GOOD" | "FAIR" | "DAMAGED";

export interface PublicationRequest {
  id: string;
  title: string;
  description: string | null;
  conditionGrade: ConditionGrade | null;
  rentalPrice: string;
  status: PublicationStatus;
  rejectionReason: string | null;
  unitId: string | null;
  createdAt: string;
  mediaIds: string[];
}

/** Exactly what POST /publication-requests accepts (the backend rejects any other field). */
export interface CreatePublicationInput {
  title: string;
  description?: string;
  conditionGrade?: ConditionGrade;
  rentalPrice: number;
  mediaIds: string[];
}

export interface OwnerEarnings {
  totals: { pending: string; approved: string; processing: string; paid: string; failed: string };
  payouts: Array<{ id: string; amount: string; currency?: string; status: string; createdAt: string }>;
  nextCursor: string | null;
}

interface Page<T> {
  items: T[];
  nextCursor?: string | null;
}

export const providerApi = {
  listRequests: async (): Promise<PublicationRequest[]> =>
    unwrap(await axiosClient.get<ApiSuccess<Page<PublicationRequest>>>("/publication-requests/mine", { params: { pageSize: 50 } })).items ?? [],

  createRequest: async (input: CreatePublicationInput): Promise<PublicationRequest> =>
    unwrap(await axiosClient.post<ApiSuccess<PublicationRequest>>("/publication-requests", input)),

  getEarnings: async (): Promise<OwnerEarnings> =>
    unwrap(await axiosClient.get<ApiSuccess<OwnerEarnings>>("/owner/earnings", { params: { pageSize: 5 } })),
};
