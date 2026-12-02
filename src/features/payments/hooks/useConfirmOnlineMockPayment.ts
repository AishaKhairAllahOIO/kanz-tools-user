import { useMutation, useQueryClient } from "@tanstack/react-query";
import { paymentsApi } from "../api/payments.api";
import { ordersKeys } from "../../orders/api/orders.keys";

export function useConfirmOnlineMockPayment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ paymentId, idempotencyKey }: { paymentId: string; idempotencyKey: string }) =>
      paymentsApi.confirmOnlineMock({ paymentId, idempotencyKey }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ordersKeys.all });
    },
  });
}
