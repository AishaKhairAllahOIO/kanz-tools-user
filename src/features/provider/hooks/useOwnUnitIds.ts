import { useCallback, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useSession } from "@features/auth";
import { providerKeys } from "../api/provider.keys";
import { providerApi } from "../api/provider.api";

/** Tells whether a unit belongs to the signed-in user (an owner cannot rent their own tool, so its add-to-cart is locked). */
export function useOwnUnitIds(): (unitId?: string | null) => boolean {
  const session = useSession();
  const { data } = useQuery({
    queryKey: providerKeys.units,
    queryFn: providerApi.listMyUnits,
    enabled: Boolean(session),
    staleTime: 5 * 60_000,
  });
  const ids = useMemo(() => new Set((data ?? []).map((unit) => unit.id)), [data]);
  return useCallback((unitId) => Boolean(unitId) && ids.has(unitId as string), [ids]);
}
