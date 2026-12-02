import type { AvailabilityRequest, AvailabilityResult } from "../types/availability.types";
import { mockAvailability } from "./data";

const delay = <T>(value: T): Promise<T> =>
  new Promise((resolve) => globalThis.setTimeout(() => resolve(value), 150));

export const availabilityApiMock = {
  check: async (payload: AvailabilityRequest): Promise<AvailabilityResult> =>
    delay({
      ...mockAvailability,
      available: true,
      items: payload.unitIds.map((unitId) => ({
        unitId,
        available: true,
      })),
    }),
  checkCart: async (): Promise<AvailabilityResult> => delay({ ...mockAvailability }),
};
