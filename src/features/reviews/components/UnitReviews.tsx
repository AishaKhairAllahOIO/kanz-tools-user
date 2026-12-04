import { useTranslation } from "react-i18next";
import { formatDate } from "@shared/utils/formatDate";
import { useUnitReviews } from "../hooks/useReviews";
import { formatRating, toRatingSummary } from "../utils/rating";
import { RatingStars } from "./RatingStars";

export function UnitReviews({ unitId }: { unitId: string }) {
  const { t } = useTranslation();
  const query = useUnitReviews(unitId);
  const pages = query.data?.pages ?? [];
  const summary = pages[0] ? toRatingSummary(pages[0]) : null;
  const reviews = pages.flatMap((page) => page.items);

  if (query.isPending || query.isError) return null;

  return (
    <section className="kt-panel unit-reviews" aria-labelledby="unit-reviews-title">
      <div className="unit-reviews__head">
        <h2 id="unit-reviews-title" className="kt-panel__title">{t("reviews:title")}</h2>
        {summary && (
          <div className="unit-reviews__summary">
            <strong>{formatRating(summary.average)}</strong>
            <RatingStars value={summary.average} />
            <span>{t("reviews:count", { count: summary.count })}</span>
          </div>
        )}
      </div>

      {reviews.length === 0 ? (
        <p className="kt-panel__text">{t("reviews:empty")}</p>
      ) : (
        <ul className="unit-reviews__list">
          {reviews.map((review) => (
            <li key={review.id} className="unit-reviews__item">
              <div className="unit-reviews__meta">
                <RatingStars value={review.rating} size={16} />
                <time dateTime={review.createdAt}>{formatDate(review.createdAt)}</time>
              </div>
              {review.comment && <p>{review.comment}</p>}
            </li>
          ))}
        </ul>
      )}

      {query.hasNextPage && (
        <button className="kt-btn kt-btn--outline" type="button" disabled={query.isFetchingNextPage} onClick={() => void query.fetchNextPage()}>
          {query.isFetchingNextPage ? t("reviews:loadingMore") : t("reviews:loadMore")}
        </button>
      )}
    </section>
  );
}
