import { useQuery } from "@tanstack/react-query";
import { useSession } from "@features/auth";
import { providerKeys } from "../api/provider.keys";
import { providerApi } from "../api/provider.api";

/**
 * Photo ids of one of the signed-in user's own tools. The public catalogue sometimes returns no photos for a
 * provider-owned unit, while the owner's own endpoints still know them: the unit's media in "my units", or the media
 * the owner attached to the publication request that created it. Only queried when `enabled` (no photo came from the catalogue).
 */
export function useOwnUnitPhotos(unitId: string | undefined, enabled: boolean): string[] {
  const session = useSession();
  const active = Boolean(session && unitId && enabled);
  const units = useQuery({ queryKey: providerKeys.units, queryFn: providerApi.listMyUnits, enabled: active, staleTime: 5 * 60_000 });
  const requests = useQuery({ queryKey: providerKeys.requests, queryFn: providerApi.listRequests, enabled: active, staleTime: 5 * 60_000 });
  if (!active) return [];
  const own = units.data?.find((unit) => unit.id === unitId);
  if (own?.media?.length) return own.media.map((item) => item.id);
  return requests.data?.find((request) => request.unitId === unitId)?.mediaIds ?? [];
}
