import type { CatalogUnit } from "../types/product.types";
import type { ProductCardView } from "@features/catalog/components/ProductCard";
import { formatMoney } from "@shared/utils/formatCurrency";
import { PRODUCT_PATHS } from "../routes/products.paths";
import { t } from "@shared/i18n";

export const DAILY_PRICE_LABEL = t("catalog:unitCard.priceLabel");

export function dailyPrice(unit: CatalogUnit): string | undefined {
  return unit.rentalPrices?.find((price) => price.periodUnit === "DAY")?.amount;
}

export function unitToCard(unit: CatalogUnit): ProductCardView {
  const daily = dailyPrice(unit);
  return {
    id: unit.id ?? "",
    favorite: unit.id ? { kind: "unit", id: unit.id } : undefined,
    name: unit.title ?? unit.variant?.name ?? "",
    ratingUnitIds: unit.id ? [unit.id] : undefined,
    summary: unit.description ?? unit.variant?.name,
    image: unit.media?.find((item) => item.mediaType === "IMAGE" && item.url)?.url,
    price: daily ? formatMoney(daily) : undefined,
    priceLabel: DAILY_PRICE_LABEL,
    detailsTo: PRODUCT_PATHS.unitDetails.replace(":unitId", unit.id ?? ""),
  };
}

const CONDITION_LABELS = {
  EXCELLENT: t("catalog:unitCard.condition.EXCELLENT"),
  GOOD: t("catalog:unitCard.condition.GOOD"),
  FAIR: t("catalog:unitCard.condition.FAIR"),
  DAMAGED: t("catalog:unitCard.condition.DAMAGED"),
} as const;

export function conditionLabel(grade: CatalogUnit["conditionGrade"]): string | undefined {
  return grade ? CONDITION_LABELS[grade] : undefined;
}
