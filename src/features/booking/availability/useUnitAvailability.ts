import { availabilityKeys } from "./availability.keys";
import { useQuery } from "@tanstack/react-query";
import { axiosClient, unwrap } from "@shared/api/AxiosClient";
import type { ApiSuccess } from "@shared/api/api.types";
import { USE_MOCK } from "@app/config/app.config";
import { useSession } from "@features/auth";
import { t } from "@shared/i18n";

type AvailabilityCode = "UNIT_NOT_FOUND" | "UNIT_NOT_ELIGIBLE" | "OWNER_SELF_RENTAL" | "UNIT_NOT_AVAILABLE" | "INVALID_RENTAL_PERIOD" | null;

interface CheckedUnit {
  unitId: string;
  available: boolean;
  code: AvailabilityCode;
}

export interface UnitAvailability {
  available: boolean;
  label: string;
}

function toAvailability({ available, code }: CheckedUnit): UnitAvailability {
  if (available) return { available: true, label: "" };
  if (code === "UNIT_NOT_AVAILABLE") return { available: false, label: t("cart:availability.booked") };
  if (code === "OWNER_SELF_RENTAL") return { available: false, label: t("cart:availability.own") };
  return { available: false, label: t("cart:availability.unavailable") };
}

function lookup(data: Map<string, UnitAvailability> | undefined) {
  return (unitId: string | undefined): UnitAvailability | undefined => (unitId ? data?.get(unitId) : undefined);
}

/** Are these units free for the given rental period? Only meaningful once the client has chosen dates. */
export function useUnitAvailability(unitIds: ReadonlyArray<string | undefined>, period: { start: string; end: string } | null) {
  const session = useSession();
  const ids = [...new Set(unitIds.filter((id): id is string => Boolean(id)))].sort();
  const valid = Boolean(period && new Date(period.end) > new Date(period.start));
  const query = useQuery({
    queryKey: availabilityKeys.units(period?.start, period?.end, ids.join(",")),
    enabled: Boolean(session) && valid && ids.length > 0,
    staleTime: 15_000,
    queryFn: async () => {
      // Mock mode has no server to ask: every unit counts as free (no booked/own badges).
      if (USE_MOCK) return new Map<string, UnitAvailability>();
      const response = await axiosClient.post<ApiSuccess<{ units: CheckedUnit[] }>>("/availability/check", {
        rentalStart: period!.start,
        rentalEnd: period!.end,
        unitIds: ids,
      });
      return new Map(unwrap(response).units.map((unit) => [unit.unitId, toAvailability(unit)]));
    },
  });
  return lookup(query.data);
}

/** Availability of the units in the cart, each for its own stored rental period. `signature` re-checks when the cart changes. */
export function useCartAvailability(enabled: boolean, signature: string) {
  const session = useSession();
  const query = useQuery({
    queryKey: availabilityKeys.cart(signature),
    enabled: Boolean(session) && enabled,
    staleTime: 15_000,
    queryFn: async () => {
      if (USE_MOCK) return new Map<string, UnitAvailability>();
      const response = await axiosClient.get<ApiSuccess<{ units: CheckedUnit[] }>>("/availability/cart");
      return new Map(unwrap(response).units.map((unit) => [unit.unitId, toAvailability(unit)]));
    },
  });
  return lookup(query.data);
}
