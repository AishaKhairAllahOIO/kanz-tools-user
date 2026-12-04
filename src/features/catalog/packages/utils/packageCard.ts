import type { Package } from "../types/package.types";
import type { ProductCardView } from "@features/catalog";
import { t } from "@shared/i18n";
import { formatMoney } from "@shared/utils/formatCurrency";
import { PACKAGE_PATHS } from "../routes/packages.paths";

const VISIBLE_TOOL_CHIPS = 2;

export interface PackageToolInfo {
  name: string;
  dailyPrice?: number;
  /** Photo of one of the variant's units (packages have no public image of their own). */
  image?: string;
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
  const hiddenTools = Math.max(0, lines.length - VISIBLE_TOOL_CHIPS);
  return {
    id: item.id ?? item.name ?? "",
    favorite: item.id ? { kind: "package", id: item.id } : undefined,
    name: item.name ?? "",
    image,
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
