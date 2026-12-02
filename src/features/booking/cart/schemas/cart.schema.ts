import { z } from "zod";

export const cartLineItemInputSchema = z.object({
  unitId: z.string().uuid(),
}).strict();

export const cartLineInputSchema = z.object({
  lineType: z.enum(["CURATED", "CUSTOM"]),
  packageId: z.string().uuid().optional(),
  items: z.array(cartLineItemInputSchema).max(50).optional(),
}).strict().superRefine((line, context) => {
  if (line.lineType === "CURATED" && !line.packageId) {
    context.addIssue({
      code: "custom",
      path: ["packageId"],
      message: "packageId is required for CURATED cart lines.",
    });
  }
  if (line.lineType === "CUSTOM" && !line.items) {
    context.addIssue({
      code: "custom",
      path: ["items"],
      message: "items are required for CUSTOM cart lines.",
    });
  }
});

export const cartItemUpdateSchema = z.object({
  startAt: z.string().datetime().optional(),
  endAt: z.string().datetime().optional(),
  addressId: z.string().uuid().optional(),
}).strict();
