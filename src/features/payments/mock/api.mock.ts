import { API_ERROR_CODES, ApiError } from "../../../shared/api/axiosError";
import type { Payment } from "../types/payment.types";
import { mockOrders } from "../../orders/mock/data";
import { mockPayments } from "./data";

const payments = mockPayments;
const confirmations = new Map<string, { paymentId: string; result: Payment }>();
const delay = <T>(value: T): Promise<T> =>
  new Promise((resolve) => globalThis.setTimeout(() => resolve(value), 150));

export const paymentsApiMock = {
  confirmOnlineMock: async ({
    paymentId,
    idempotencyKey = crypto.randomUUID(),
  }: {
    paymentId: string;
    idempotencyKey?: string;
  }): Promise<Payment> => {
    const replay = confirmations.get(idempotencyKey);
    if (replay) {
      if (replay.paymentId !== paymentId) {
        throw new ApiError({
          kind: "http",
          status: 409,
          code: API_ERROR_CODES.IDEMPOTENCY_KEY_REUSED,
          message: "Idempotency key was already used with a different request.",
        });
      }
      return delay({ ...replay.result });
    }

    const index = payments.findIndex((payment) => payment.id === paymentId);
    if (index < 0) {
      throw new ApiError({
        kind: "http",
        status: 404,
        code: API_ERROR_CODES.NOT_FOUND,
        message: "Payment not found.",
      });
    }
    if (payments[index].paymentMethod !== "ONLINE_MOCK" || payments[index].status !== "PENDING") {
      throw new ApiError({
        kind: "http",
        status: 422,
        code: API_ERROR_CODES.VALIDATION_ERROR,
        message: "Payment is not eligible for online mock confirmation.",
      });
    }

    const paidAt = new Date().toISOString();
    const result: Payment = {
      ...payments[index],
      status: "PAID",
      transactionReference: `MOCK-${paymentId}`,
      paidAt,
    };
    payments[index] = result;
    const order = mockOrders.find((entry) => entry.id === result.orderId);
    if (order?.payment) {
      order.payment = { ...order.payment, status: "PAID", paidAt };
    }
    confirmations.set(idempotencyKey, { paymentId, result });
    return delay({ ...result });
  },
};
