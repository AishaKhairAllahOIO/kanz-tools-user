import { toLatinDigits } from "@shared/utils/local";
import type { Package } from "../types/package.types";
import type { ProductCardView } from "@features/catalog/components/ProductCard";
import { t } from "@shared/i18n";
import { formatMoney } from "@shared/utils/formatCurrency";
import { PACKAGE_PATHS } from "../routes/packages.paths";

const VISIBLE_TOOL_CHIPS = 2;

export interface PackageToolInfo {
  name: string;
  dailyPrice?: number;
  /** Photo of one of the variant's units (packages have no public image of their own). */
  image?: string;
  /** Up to a few photos of the variant's units, for the package gallery. */
  images?: readonly string[];
  /** One unit per variant is enough to estimate the package rating without a request per unit. */
  ratingUnitId?: string;
  /** How many bookable units of this variant exist (caps the quantity of a custom package line). */
  stock?: number;
}

export function packageToolsCount(item: Package): number {
  return item.items?.reduce((total, line) => total + line.quantity, 0) ?? 0;
}

export function packageToCard(item: Package, tools?: ReadonlyMap<string, PackageToolInfo>): ProductCardView {
  const toolsCount = packageToolsCount(item);
  const lines = (item.items ?? []).map((line) => ({ line, info: tools?.get(line.variantId) }));
  const names = lines.map(({ info }) => info?.name).filter((name): name is string => Boolean(name));
  const priced = lines.length > 0 && lines.every(({ info }) => info?.dailyPrice !== undefined);
  const total = priced ? lines.reduce((sum, { line, info }) => sum + (info?.dailyPrice ?? 0) * line.quantity, 0) : 0;
  const image = lines.map(({ info }) => info?.image).find(Boolean);
  const ratingUnitIds = lines.flatMap(({ info }) => (info?.ratingUnitId ? [info.ratingUnitId] : []));
  const hiddenTools = Math.max(0, lines.length - VISIBLE_TOOL_CHIPS);
  return {
    id: item.id ?? item.name ?? "",
    favorite: item.id ? { kind: "package", id: item.id } : undefined,
    name: toLatinDigits(item.name ?? ""),
    image,
    ratingUnitIds: ratingUnitIds.length ? ratingUnitIds : undefined,
    summary: item.description || (toolsCount ? t("catalog:packages.toolsCount", { count: toolsCount }) : undefined),
    chips: names.length
      ? names.slice(0, VISIBLE_TOOL_CHIPS)
      : toolsCount
        ? [t("catalog:packages.toolsCount", { count: toolsCount })]
        : undefined,
    moreChip: names.length && hiddenTools ? t("catalog:packages.moreTools", { count: hiddenTools }) : undefined,
    price: priced && total > 0 ? formatMoney(total.toFixed(2)) : undefined,
    priceLabel: priced && total > 0 ? t("catalog:packages.priceLabelDay") : undefined,
    detailsTo: PACKAGE_PATHS.details.replace(":packageId", item.id ?? ""),
  };
}
