import { z } from "zod";

export const availabilityRequestSchema = z.object({
  startAt: z.string().datetime(),
  endAt: z.string().datetime(),
  unitIds: z.array(z.string().uuid()).min(1).max(50),
}).strict();
