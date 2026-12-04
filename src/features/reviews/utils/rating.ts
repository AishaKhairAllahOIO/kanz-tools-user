import type { RatingSummary, UnitReviewsPage } from "../types/review.types";

export function toRatingSummary(page: Pick<UnitReviewsPage, "averageRating" | "reviewCount">): RatingSummary | null {
  const average = Number(page.averageRating);
  if (!page.reviewCount || !Number.isFinite(average) || average <= 0) return null;
  return { average, count: page.reviewCount };
}

export function formatRating(value: number): string {
  return value.toFixed(1);
}

/** Weighted mean of several rating summaries (each weighted by its review count); null when nobody reviewed. */
export function combineRatings(summaries: ReadonlyArray<RatingSummary | null | undefined>): RatingSummary | null {
  let count = 0;
  let sum = 0;
  for (const summary of summaries) {
    if (!summary) continue;
    count += summary.count;
    sum += summary.average * summary.count;
  }
  return count > 0 ? { average: sum / count, count } : null;
}

/** The two card fields (text + star value) for a summary, or nothing while there are no reviews. */
export function ratingToCard(summary: RatingSummary | null | undefined): { rating?: string; ratingValue?: number } {
  return summary ? { rating: formatRating(summary.average), ratingValue: summary.average } : {};
}
