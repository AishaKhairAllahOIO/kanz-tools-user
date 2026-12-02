import { axiosClient, unwrap } from "../../../../shared/api/axiosClient";
import type { ApiSuccess } from "../../../../shared/api/api.types";
import { AVAILABILITY_ENDPOINTS } from "./availability.endpoints";
import type {
  AvailabilityRequest,
  AvailabilityResult,
} from "../types/availability.types";

export const availabilityApiReal = {
  check: async (payload: AvailabilityRequest): Promise<AvailabilityResult> =>
    unwrap(
      await axiosClient.post<ApiSuccess<AvailabilityResult>>(
        AVAILABILITY_ENDPOINTS.CHECK,
        payload,
      ),
    ),
  checkCart: async (): Promise<AvailabilityResult> =>
    unwrap(
      await axiosClient.get<ApiSuccess<AvailabilityResult>>(
        AVAILABILITY_ENDPOINTS.CART,
      ),
    ),
};
import { USE_MOCK } from "../../../../shared/config/env";
import { availabilityApiMock } from "../mock/api.mock";

export const availabilityApi = USE_MOCK ? availabilityApiMock : availabilityApiReal;
