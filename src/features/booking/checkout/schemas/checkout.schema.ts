import { z } from "zod";

export const confirmOrderRequestSchema = z.object({
  paymentMethod: z.enum(["CASH", "ONLINE_MOCK"]),
});

const quotedAddressSchema = z.object({
  id: z.string().guid(),
  label: z.string().nullable(),
  recipientName: z.string().nullable(),
  recipientPhone: z.string().nullable(),
  country: z.string().nullable(),
  city: z.string(),
  area: z.string(),
  street: z.string().nullable(),
  building: z.string().nullable(),
  floor: z.string().nullable(),
  apartment: z.string().nullable(),
  latitude: z.string().nullable(),
  longitude: z.string().nullable(),
  additionalDirections: z.string().nullable(),
});

export const checkoutQuoteSchema = z.object({
  id: z.string().guid(),
  cartId: z.string().guid(),
  status: z.enum(["PENDING", "CONFIRMED", "EXPIRED", "CANCELLED"]),
  currency: z.literal("SYP"),
  expiresAt: z.string().datetime().nullable(),
  rentalTotal: z.string(),
  insuranceTotal: z.string(),
  deliveryZoneId: z.string().guid(),
  deliveryFee: z.string(),
  totalAmount: z.string(),
  technician: z.object({
    requested: z.boolean(),
    start: z.string().datetime().nullable(),
    end: z.string().datetime().nullable(),
    fee: z.string(),
  }).partial(),
  items: z.array(z.object({
    id: z.string().guid(),
    cartLineId: z.string().guid(),
    unitId: z.string().guid(),
    variantId: z.string().guid(),
    ownerUserId: z.string().guid().nullable(),
    rentalStart: z.string().datetime().nullable(),
    rentalEnd: z.string().datetime().nullable(),
    deliveryAddress: quotedAddressSchema.nullable(),
    rentalAmount: z.string(),
    insuranceAmount: z.string(),
    commissionRate: z.string(),
    platformCommission: z.string(),
    ownerAmount: z.string(),
  }).partial()),
}).partial();

export const checkoutOrderConfirmationSchema = z.object({
  orderId: z.string().guid(),
  quoteId: z.string().guid(),
  orderNumber: z.string(),
  status: z.literal("PENDING"),
  payment: z.object({
    id: z.string().guid(),
    method: z.enum(["CASH", "ONLINE_MOCK"]),
    amount: z.string(),
    currency: z.literal("SYP"),
    status: z.enum(["PENDING", "PAID", "FAILED"]),
  }),
});
