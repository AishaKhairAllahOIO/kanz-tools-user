import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { fetchCatalogUnits } from "@features/catalog";
import type { PackageToolInfo } from "../utils/packageCard";

/** Per variant: the tool's product name and the lowest daily rental price among its approved units. */
export function usePackageToolInfo(enabled = true): ReadonlyMap<string, PackageToolInfo> {
  const { data } = useQuery({
    queryKey: ["catalog", "units", "package-tool-info"],
    queryFn: fetchCatalogUnits,
    enabled,
    staleTime: 60_000,
  });
  return useMemo(() => {
    const byVariant = new Map<string, PackageToolInfo>();
    for (const unit of data ?? []) {
      const variantId = unit.variant?.id;
      if (!variantId) continue;
      const price = Number(unit.rentalPrices?.[0]?.amount);
      const current = byVariant.get(variantId);
      const name = unit.product?.name ?? unit.variant?.name ?? "";
      const image = unit.media?.find((entry) => entry.mediaType === "IMAGE" && entry.url)?.url;
      byVariant.set(variantId, {
        name: current?.name || name,
        image: current?.image ?? image,
        dailyPrice: Number.isFinite(price) && price > 0 ? Math.min(current?.dailyPrice ?? price, price) : current?.dailyPrice,
      });
    }
    return byVariant;
  }, [data]);
}
