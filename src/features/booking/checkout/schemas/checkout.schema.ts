import { z } from "zod";

export const confirmOrderRequestSchema = z.object({
  paymentMethod: z.enum(["CASH", "ONLINE_MOCK"]),
}).strict();
