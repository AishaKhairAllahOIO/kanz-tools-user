import { useMutation } from "@tanstack/react-query";
import { paymentsApi } from "../api/payments.api";

export function useConfirmOnlineMockPayment() {
  return useMutation({
    mutationFn: ({ paymentId, idempotencyKey }: { paymentId: string; idempotencyKey: string }) =>
      paymentsApi.confirmOnlineMock({ paymentId, idempotencyKey }),
  });
}
