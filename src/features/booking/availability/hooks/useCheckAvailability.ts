import { useMutation } from "@tanstack/react-query";
import { availabilityApi } from "../api/availability.api";
import type { AvailabilityRequest } from "../types/availability.types";

export function useCheckAvailability() {
  return useMutation({
    mutationFn: (payload: AvailabilityRequest) =>
      availabilityApi.check(payload),
  });
}
