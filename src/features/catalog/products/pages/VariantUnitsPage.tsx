import { Link, useParams } from "react-router";
import { FeaturePage } from "@shared/components/FeaturePage";
import { PageSkeleton } from "@shared/components/PageSkeleton";
import { StatePanel } from "@shared/components/StatePanel";
import { useAddToCartAndOpen } from "@features/booking/cart";
import { ProductCard } from "@features/catalog";
import { formatRating, useUnitRatings } from "@features/reviews";
import { PRODUCT_PATHS } from "../routes/products.paths";
import { unitToCard } from "../utils/unitCard";
import { useVariantUnits } from "../hooks/useVariantUnits";
import { useTranslation } from "react-i18next";

export function VariantUnitsPage() {
  const { t } = useTranslation();
  const { variantId } = useParams();
  const unitsQuery = useVariantUnits(variantId ?? "");
  const cart = useAddToCartAndOpen();
  const units = unitsQuery.data ?? [];
  const ratings = useUnitRatings(units.map((unit) => unit.id ?? ""));
  const first = units[0];

  return (
    <FeaturePage
      title={first?.variant?.name ?? t("catalog:variants.title")}
      description={t("catalog:variants.subtitle")}
    >
      {unitsQuery.isPending && <PageSkeleton label={t("catalog:variants.loading")} layout="grid" count={3} />}

      {unitsQuery.isError && (
        <StatePanel
          variant="error"
          title={t("catalog:variants.loadFailed")}
          description={t("catalog:variants.loadFailedHint")}
          actions={<button className="kt-btn" type="button" onClick={() => void unitsQuery.refetch()}>{t("catalog:variants.retry")}</button>}
        />
      )}

      {unitsQuery.isSuccess && units.length === 0 && (
        <StatePanel
          variant="empty"
          title={t("catalog:variants.emptyTitle")}
          description={t("catalog:variants.emptyHint")}
          actions={<Link className="kt-btn kt-btn--outline" to={PRODUCT_PATHS.list}>{t("catalog:variants.backToProducts")}</Link>}
        />
      )}

      {units.length > 0 && (
        <div className="catalog-grid">
          {units.map((unit, index) => (
            <ProductCard
              key={unit.id}
              variant="tool"
              card={{
                ...unitToCard(unit),
                rating: ratings[index]?.summary ? formatRating(ratings[index]!.summary!.average) : undefined,
                ratingValue: ratings[index]?.summary?.average,
                busy: cart.isPending,
                onAdd: () => {
                  if (unit.id) void cart.add({ lineType: "CUSTOM", items: [{ unitId: unit.id }] });
                },
              }}
            />
          ))}
        </div>
      )}
    </FeaturePage>
  );
}
