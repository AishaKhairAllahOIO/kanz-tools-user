import { landingKeys } from "../api/landing.keys";
import { useQuery } from "@tanstack/react-query";
import { fetchCatalogUnitsPreview } from "@features/catalog";
import { USE_MOCK } from "@app/config/app.config";
import { LANDING_ROW_SIZE } from "../utils/landing.content";

export function useLandingUnits(limit = LANDING_ROW_SIZE) {
  return useQuery({
    queryKey: landingKeys.units(limit),
    queryFn: () => fetchCatalogUnitsPreview(limit),
    enabled: !USE_MOCK,
    staleTime: 60_000,
  });
}
