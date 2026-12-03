import { z } from "zod";

export const updateProfileSchema = z.object({
  fullName: z.string().min(2).max(150).nullable().optional(),
}).strict();

export const addressInputSchema = z.object({
  addressType: z.enum(["HOME", "WORK", "OTHER"]).optional(),
  label: z.string().max(100).nullable().optional(),
  city: z.string().min(2).max(100),
  area: z.string().min(2).max(150),
  street: z.string().max(200).nullable().optional(),
  isDefault: z.boolean().optional(),
}).strict();

export const addressPatchSchema = addressInputSchema.partial().strict();

export const accountProfileSchema = z.object({
  id: z.string().guid(),
  fullName: z.string(),
  phone: z.string().regex(/^\+[1-9]\d{7,14}$/),
  status: z.enum(["ACTIVE", "SUSPENDED", "DELETED"]),
  phoneVerifiedAt: z.string().datetime().nullable(),
  provider: z.object({ userId: z.string().guid() }).strict().nullable(),
}).strict();

export const addressRecordSchema = z.object({
  id: z.string().guid(),
  userId: z.string().guid(),
  addressType: z.enum(["HOME", "WORK", "OTHER"]),
  label: z.string().max(100).nullable(),
  city: z.string().min(2).max(100),
  area: z.string().min(2).max(150),
  street: z.string().max(200).nullable(),
  isDefault: z.boolean(),
  createdAt: z.string().datetime(),
  recipientName: z.string().nullable(),
  recipientPhone: z.string().nullable(),
  country: z.string().nullable(),
  building: z.string().nullable(),
  floor: z.string().nullable(),
  apartment: z.string().nullable(),
  latitude: z.string().nullable(),
  longitude: z.string().nullable(),
  additionalDirections: z.string().nullable(),
}).strict();
