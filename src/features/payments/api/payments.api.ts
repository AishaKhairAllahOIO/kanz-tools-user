import {
  axiosClient,
  createIdempotencyKey,
  unwrap,
  withIdempotencyKey,
} from "../../../shared/api/axiosClient";
import type { ApiSuccess } from "../../../shared/api/api.types";
import { PAYMENTS_ENDPOINTS } from "./payments.endpoints";
import type { OnlineMockPaymentConfirmation, Payment } from "../types/payment.types";
import { onlineMockPaymentConfirmationSchema } from "../schemas/payment.schema";

export const paymentsApiReal = {
  confirmOnlineMock: async ({
    paymentId,
    idempotencyKey = createIdempotencyKey(),
  }: {
    paymentId: string;
    idempotencyKey?: string;
  }): Promise<OnlineMockPaymentConfirmation> =>
    onlineMockPaymentConfirmationSchema.parse(unwrap(
      await axiosClient.post<ApiSuccess<Payment>>(
        PAYMENTS_ENDPOINTS.CONFIRM_ONLINE_MOCK(paymentId),
        undefined,
        withIdempotencyKey(idempotencyKey),
      ),
    )),
};
import { USE_MOCK } from "../../../shared/config/env";
import { paymentsApiMock } from "../mock/api.mock";

export const paymentsApi = USE_MOCK ? paymentsApiMock : paymentsApiReal;
