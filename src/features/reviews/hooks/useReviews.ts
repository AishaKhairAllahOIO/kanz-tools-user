import { useInfiniteQuery, useMutation, useQueries, useQuery, useQueryClient } from "@tanstack/react-query";
import { USE_MOCK } from "@app/config/app.config";
import { reviewsApi } from "../api/reviews.api";
import { toRatingSummary } from "../utils/rating";
import type { CreateReviewInput, UnitReview } from "../types/review.types";

export const reviewsKeys = {
  all: ["reviews"] as const,
  unit: (unitId: string) => ["reviews", "unit", unitId] as const,
  unitSummary: (unitId: string) => ["reviews", "unit-summary", unitId] as const,
  mine: ["reviews", "mine"] as const,
};

export function useUnitReviews(unitId: string) {
  return useInfiniteQuery({
    queryKey: reviewsKeys.unit(unitId),
    initialPageParam: undefined as string | undefined,
    queryFn: ({ pageParam }) => reviewsApi.forUnit(unitId, { cursor: pageParam }),
    getNextPageParam: (last) => last.nextCursor ?? undefined,
    enabled: Boolean(unitId) && !USE_MOCK,
  });
}

export function useUnitRatings(unitIds: readonly string[]) {
  const results = useQueries({
    queries: unitIds.map((unitId) => ({
      queryKey: reviewsKeys.unitSummary(unitId),
      queryFn: async () => toRatingSummary(await reviewsApi.forUnit(unitId, { pageSize: 1 })),
      enabled: Boolean(unitId) && !USE_MOCK,
      staleTime: 60_000,
      retry: false,
    })),
  });
  return unitIds.map((unitId, index) => ({ unitId, summary: results[index]?.data ?? null }));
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
