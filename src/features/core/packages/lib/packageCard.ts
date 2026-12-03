import type { Package } from "../../contracts/package.types";
import type { ProductCardView } from "../../../landing/components/shared/ProductCard";
import { PACKAGE_PATHS } from "../.routes/packages.paths";

export function packageToolsCount(item: Package): number {
  return item.items?.reduce((total, line) => total + line.quantity, 0) ?? 0;
}

export function packageToCard(item: Package): ProductCardView {
  const toolsCount = packageToolsCount(item);
  return {
    id: item.id ?? item.name ?? "",
    favorite: item.id ? { kind: "package", id: item.id } : undefined,
    name: item.name ?? "",
    summary: item.description || (toolsCount ? `${toolsCount} أدوات` : undefined),
    chips: toolsCount ? [`${toolsCount} أدوات`] : undefined,
    detailsTo: PACKAGE_PATHS.details.replace(":packageId", item.id ?? ""),
  };
}
