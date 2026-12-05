import { useCallback, useMemo } from "react";
import { useQueries } from "@tanstack/react-query";
import { productsKeys } from "../api/products.keys";
import { productDetailsApi } from "../api/productDetails.api";
import { useCatalogUnits } from "./useCatalogUnits";
import type { Media } from "../types/product.types";

export interface UnitInfo {
  name?: string;
  media?: Media[];
}

/**
 * Name + photos of units referenced by id (orders, cart...). Comes from the shared catalog query first;
 * units it does not hold are fetched individually.
 */
export function useUnitInfo(unitIds: readonly (string | undefined)[] = []): (unitId: string | undefined) => UnitInfo | undefined {
  const { data } = useCatalogUnits();
  const missing = useMemo(() => {
    if (!data) return [];
    const known = new Set(data.map((unit) => unit.id));
    return [...new Set(unitIds.filter((id): id is string => Boolean(id) && !known.has(id as string)))];
  }, [data, unitIds]);

  const extra = useQueries({
    queries: missing.map((id) => ({
      queryKey: productsKeys.unit(id),
      queryFn: () => productDetailsApi.getUnit(id),
      staleTime: 5 * 60_000,
    })),
  });
  const extraUnits = useMemo(
    () => new Map(extra.flatMap((query, index) => (query.data ? [[missing[index], query.data] as const] : []))),
    [extra, missing],
  );

  return useCallback(
    (unitId) => {
      if (!unitId) return undefined;
      const unit = data?.find((entry) => entry.id === unitId) ?? extraUnits.get(unitId);
      if (!unit) return undefined;
      return { name: unit.title || unit.variant?.name || unit.product?.name, media: unit.media };
    },
    [data, extraUnits],
  );
}
