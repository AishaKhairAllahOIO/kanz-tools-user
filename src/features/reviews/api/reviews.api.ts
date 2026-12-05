import { axiosClient, unwrap } from "@shared/api/AxiosClient";
import type { ApiSuccess } from "@shared/api/api.types";
import { REVIEWS_ENDPOINTS } from "./reviews.endpoints";
import type { CreateReviewInput, MyReviewsPage, UnitReview, UnitReviewsPage } from "../types/review.types";

export const reviewsApi = {
  forUnit: async (unitId: string, params: { cursor?: string; pageSize?: number } = {}): Promise<UnitReviewsPage> => {
    const page = unwrap(await axiosClient.get<ApiSuccess<UnitReviewsPage>>(REVIEWS_ENDPOINTS.forUnit(unitId), { params: { pageSize: 10, ...params } }));
    return { ...page, items: page.items ?? [], nextCursor: page.nextCursor ?? null };
  },

  mine: async (params: { cursor?: string; pageSize?: number } = {}): Promise<MyReviewsPage> => {
    const page = unwrap(await axiosClient.get<ApiSuccess<MyReviewsPage>>(REVIEWS_ENDPOINTS.mine, { params: { pageSize: 100, ...params } }));
    return { items: page.items ?? [], nextCursor: page.nextCursor ?? null };
  },

  create: async ({ orderId, orderItemId, ...body }: CreateReviewInput): Promise<UnitReview> =>
    unwrap(await axiosClient.post<ApiSuccess<UnitReview>>(REVIEWS_ENDPOINTS.create(orderId, orderItemId), body)),
};
