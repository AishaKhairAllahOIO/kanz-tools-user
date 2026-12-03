import { z } from "zod";

export const onlineMockPaymentConfirmationSchema = z.object({
  id: z.string().guid(),
  orderId: z.string().guid(),
  amount: z.string(),
  currency: z.literal("SYP"),
  paymentMethod: z.literal("ONLINE_MOCK"),
  status: z.literal("PAID"),
  transactionReference: z.string().nullable(),
  paidAt: z.string().datetime().nullable(),
});
