import {
  axiosClient,
  createIdempotencyKey,
  unwrap,
  withIdempotencyKey,
} from "../../../../shared/api/axiosClient";
import type { ApiSuccess } from "../../../../shared/api/api.types";
import { CHECKOUT_ENDPOINTS } from "./checkout.endpoints";
import type {
  CheckoutQuote,
  ConfirmOrderVariables,
  CheckoutOrderConfirmation,
} from "../types/checkout.types";

export const checkoutApiReal = {
  createQuote: async (): Promise<CheckoutQuote> =>
    unwrap(
      await axiosClient.post<ApiSuccess<CheckoutQuote>>(
        CHECKOUT_ENDPOINTS.QUOTE,
      ),
    ),

  confirmOrder: async ({
    quoteId,
    payload,
    idempotencyKey = createIdempotencyKey(),
  }: ConfirmOrderVariables): Promise<CheckoutOrderConfirmation> =>
    unwrap(
      await axiosClient.post<ApiSuccess<CheckoutOrderConfirmation>>(
        CHECKOUT_ENDPOINTS.CONFIRM(quoteId),
        payload,
        withIdempotencyKey(idempotencyKey),
      ),
    ),
};
import { USE_MOCK } from "../../../../shared/config/env";
import { checkoutApiMock } from "../mock/api.mock";

export const checkoutApi = USE_MOCK ? checkoutApiMock : checkoutApiReal;
