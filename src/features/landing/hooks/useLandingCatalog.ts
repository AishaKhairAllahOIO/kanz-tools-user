import { useQuery } from "@tanstack/react-query";
import { fetchCatalogUnitsPreview } from "../../core/api/catalog.real";
import { USE_MOCK } from "../../../shared/config/env";
import { LANDING_ROW_SIZE } from "../content/landing.content";

/** Public catalog: guests see real units too. */
export function useLandingUnits(limit = LANDING_ROW_SIZE) {
  return useQuery({
    queryKey: ["landing", "units", limit],
    queryFn: () => fetchCatalogUnitsPreview(limit),
    enabled: !USE_MOCK,
    staleTime: 60_000,
  });
}
