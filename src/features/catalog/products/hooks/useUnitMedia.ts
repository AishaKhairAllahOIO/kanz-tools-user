import { useCallback, useMemo } from "react";
import { useQueries } from "@tanstack/react-query";
import { productsKeys } from "../api/products.keys";
import { productDetailsApi } from "../api/productDetails.api";
import { useCatalogUnits } from "./useCatalogUnits";
import type { Media } from "../types/product.types";

/**
 * The cart and quote responses carry no photos, so a unit's photos come from the shared catalog query
 * (same cache as the products page). Units missing from that list (e.g. a unit outside the first catalog
 * page) are fetched individually by id so no line is left with a placeholder.
 */
export function useUnitMedia(unitIds: readonly (string | undefined)[] = []): (unitId: string | undefined, own?: Media[]) => Media[] | undefined {
  const { data } = useCatalogUnits();
  const missing = useMemo(() => {
    if (!data) return [];
    const known = new Set(data.filter((unit) => unit.media?.length).map((unit) => unit.id));
    return [...new Set(unitIds.filter((id): id is string => Boolean(id) && !known.has(id as string)))];
  }, [data, unitIds]);

  const extra = useQueries({
    queries: missing.map((id) => ({
      queryKey: productsKeys.unit(id),
      queryFn: () => productDetailsApi.getUnit(id),
      staleTime: 5 * 60_000,
    })),
  });
  const extraMedia = useMemo(
    () => new Map(extra.flatMap((query, index) => (query.data?.media?.length ? [[missing[index], query.data.media] as const] : []))),
    [extra, missing],
  );

  return useCallback(
    (unitId, own) => {
      if (own?.length) return own;
      if (!unitId) return undefined;
      return data?.find((unit) => unit.id === unitId)?.media?.length ? data.find((unit) => unit.id === unitId)?.media : extraMedia.get(unitId);
    },
    [data, extraMedia],
  );
}
