import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { fetchCatalogUnits } from "@features/catalog";
import { combineRatings, useUnitRatings, type RatingSummary } from "@features/reviews";
import type { Package } from "../types/package.types";

/**
 * Packages have no reviews of their own: a package's rating is the review-weighted mean of the
 * ratings of every unit whose variant the package contains. Returns a lookup by package.
 */
export function usePackageRatings(packages: readonly Package[]): (item: Package) => RatingSummary | null {
  const { data: units } = useQuery({
    queryKey: ["catalog", "units", "package-tool-info"],
    queryFn: fetchCatalogUnits,
    staleTime: 60_000,
  });

  const wantedVariants = useMemo(
    () => new Set(packages.flatMap((item) => (item.items ?? []).map((line) => line.variantId))),
    [packages],
  );
  const relevantUnits = useMemo(
    () => (units ?? []).filter((unit) => unit.id && unit.variant?.id && wantedVariants.has(unit.variant.id)),
    [units, wantedVariants],
  );
  const ratings = useUnitRatings(relevantUnits.map((unit) => unit.id ?? ""));

  const byVariant = new Map<string, Array<RatingSummary | null>>();
  relevantUnits.forEach((unit, index) => {
    const variantId = unit.variant?.id ?? "";
    byVariant.set(variantId, [...(byVariant.get(variantId) ?? []), ratings[index]?.summary ?? null]);
  });
  return (item) => combineRatings((item.items ?? []).flatMap((line) => byVariant.get(line.variantId) ?? []));
}
