import {
  axiosClient,
  createIdempotencyKey,
  unwrap,
  withIdempotencyKey,
} from "../../../../shared/api/axiosClient";
import type { ApiSuccess } from "../../../../shared/api/api.types";
import { CHECKOUT_ENDPOINTS } from "./checkout.endpoints";
import {
  checkoutOrderConfirmationSchema,
  checkoutQuoteSchema,
  confirmOrderRequestSchema,
} from "../schemas/checkout.schema";
import type {
  CheckoutQuote,
  ConfirmOrderVariables,
  CheckoutOrderConfirmation,
} from "../types/checkout.types";

export const checkoutApiReal = {
  createQuote: async (): Promise<CheckoutQuote> =>
    checkoutQuoteSchema.parse(unwrap(
      await axiosClient.post<ApiSuccess<CheckoutQuote>>(
        CHECKOUT_ENDPOINTS.QUOTE,
      ),
    )),

  confirmOrder: async ({
    quoteId,
    payload,
    idempotencyKey = createIdempotencyKey(),
  }: ConfirmOrderVariables): Promise<CheckoutOrderConfirmation> =>
    checkoutOrderConfirmationSchema.parse(unwrap(
      await axiosClient.post<ApiSuccess<CheckoutOrderConfirmation>>(
        CHECKOUT_ENDPOINTS.CONFIRM(quoteId),
        confirmOrderRequestSchema.parse(payload),
        withIdempotencyKey(idempotencyKey),
      ),
    )),
};
import { USE_MOCK } from "../../../../shared/config/env";
import { checkoutApiMock } from "../mock/api.mock";

export const checkoutApi = USE_MOCK ? checkoutApiMock : checkoutApiReal;
