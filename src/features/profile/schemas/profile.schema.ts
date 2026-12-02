import { z } from "zod";

export const updateProfileSchema = z.object({
  fullName: z.string().min(2).max(150).optional(),
}).strict();

export const addressInputSchema = z.object({
  addressType: z.enum(["HOME", "WORK", "OTHER"]).optional(),
  label: z.string().max(100).nullable().optional(),
  city: z.string().min(2).max(100),
  area: z.string().min(2).max(150),
  street: z.string().max(200).nullable().optional(),
  isDefault: z.boolean().optional(),
}).strict();
