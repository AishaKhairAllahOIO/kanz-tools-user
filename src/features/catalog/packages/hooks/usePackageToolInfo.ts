import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { productsApi } from "@features/catalog/products/api/products.api";
import { productsKeys } from "@features/catalog/products/api/products.keys";
import type { PackageToolInfo } from "../utils/packageCard";

/** Per variant: the tool's product name and the lowest daily rental price among its approved units. */
export function usePackageToolInfo(enabled = true): ReadonlyMap<string, PackageToolInfo> {
  const { data } = useQuery({
    queryKey: productsKeys.units(),
    queryFn: productsApi.getUnits,
    enabled,
  });
  return useMemo(() => {
    const byVariant = new Map<string, PackageToolInfo>();
    for (const unit of data ?? []) {
      const variantId = unit.variant?.id;
      if (!variantId) continue;
      const price = Number(unit.rentalPrices?.[0]?.amount);
      const current = byVariant.get(variantId);
      const name = unit.product?.name ?? unit.variant?.name ?? "";
      const urls = (unit.media ?? []).flatMap((entry) => (entry.mediaType === "IMAGE" && entry.url ? [entry.url] : []));
      const image = urls[0];
      const images = [...new Set([...(current?.images ?? []), ...urls])].slice(0, 4);
      byVariant.set(variantId, {
        name: current?.name || name,
        image: current?.image ?? image,
        images,
        ratingUnitId: current?.ratingUnitId ?? unit.id,
        stock: (current?.stock ?? 0) + 1,
        dailyPrice: Number.isFinite(price) && price > 0 ? Math.min(current?.dailyPrice ?? price, price) : current?.dailyPrice,
      });
    }
    return byVariant;
  }, [data]);
}
