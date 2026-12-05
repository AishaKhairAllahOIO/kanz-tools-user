import { useInfiniteQuery, useMutation, useQueries, useQuery, useQueryClient } from "@tanstack/react-query";
import { USE_MOCK } from "@app/config/app.config";
import { reviewsKeys } from "../api/reviews.keys";
import { reviewsApi } from "../api/reviews.api";
import { combineRatings, toRatingSummary } from "../utils/rating";
import type { CreateReviewInput, RatingSummary, UnitReview } from "../types/review.types";

export function useUnitReviews(unitId: string) {
  return useInfiniteQuery({
    queryKey: reviewsKeys.unit(unitId),
    initialPageParam: undefined as string | undefined,
    queryFn: ({ pageParam }) => reviewsApi.forUnit(unitId, { cursor: pageParam }),
    getNextPageParam: (last) => last.nextCursor ?? undefined,
    enabled: Boolean(unitId) && !USE_MOCK,
  });
}

export function useCombinedRating(unitIds: readonly string[], enabled = true): RatingSummary | null {
  return useQueries({
    queries: unitIds.map((unitId) => ({
      queryKey: reviewsKeys.unitSummary(unitId),
      queryFn: async () => toRatingSummary(await reviewsApi.forUnit(unitId, { pageSize: 1 })),
      enabled: enabled && Boolean(unitId) && !USE_MOCK,
      staleTime: 60_000,
      retry: false,
    })),
    combine: (results) => combineRatings(results.map((result) => result.data)),
  });
}

export function useMyReviews(enabled = true) {
  return useQuery({
    queryKey: reviewsKeys.mine,
    queryFn: async () => {
      const byItem = new Map<string, UnitReview>();
      const page = await reviewsApi.mine();
      page.items.forEach((review) => review.orderItemId && byItem.set(review.orderItemId, review));
      return byItem;
    },
    enabled: enabled && !USE_MOCK,
  });
}

export function useCreateReview() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateReviewInput) => reviewsApi.create(input),
    onSuccess: (review, input) => {
      void queryClient.invalidateQueries({ queryKey: reviewsKeys.mine });
      void queryClient.invalidateQueries({ queryKey: reviewsKeys.unit(input.unitId) });
      void queryClient.invalidateQueries({ queryKey: reviewsKeys.unitSummary(input.unitId) });
      return review;
    },
  });
}
