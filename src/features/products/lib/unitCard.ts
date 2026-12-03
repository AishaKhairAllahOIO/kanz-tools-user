import type { CatalogUnit } from "../../core/contracts/product.types";
import type { ProductCardView } from "../../landing/components/shared/ProductCard";
import { formatMoney } from "../../../shared/utils/formatCurrency";
import { PRODUCT_PATHS } from "../.routes/products.paths";

export const DAILY_PRICE_LABEL = "سعر الإيجار باليوم";

export function dailyPrice(unit: CatalogUnit): string | undefined {
  return unit.rentalPrices?.find((price) => price.periodUnit === "DAY")?.amount;
}

/** One catalog unit as the shared product card (landing + catalog + variant pages). */
export function unitToCard(unit: CatalogUnit): ProductCardView {
  const daily = dailyPrice(unit);
  return {
    id: unit.id ?? "",
    favorite: unit.id ? { kind: "unit", id: unit.id } : undefined,
    name: unit.title ?? unit.variant?.name ?? "",
    summary: unit.description ?? unit.variant?.name,
    image: unit.media?.find((item) => item.mediaType === "IMAGE" && item.url)?.url,
    price: daily ? formatMoney(daily) : undefined,
    priceLabel: DAILY_PRICE_LABEL,
    detailsTo: PRODUCT_PATHS.unitDetails.replace(":unitId", unit.id ?? ""),
  };
}

const CONDITION_LABELS = {
  EXCELLENT: "حالة ممتازة",
  GOOD: "حالة جيدة",
  FAIR: "حالة مقبولة",
  DAMAGED: "متضررة",
} as const;

export function conditionLabel(grade: CatalogUnit["conditionGrade"]): string | undefined {
  return grade ? CONDITION_LABELS[grade] : undefined;
}
