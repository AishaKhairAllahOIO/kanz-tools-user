import type { CheckoutQuote } from "../types/checkout.types";

export const mockCheckoutQuote: CheckoutQuote = {
  id: "b1000000-0000-4000-8000-000000000001",
  cartId: "90000000-0000-4000-8000-000000000001",
  status: "PENDING",
  expiresAt: "2026-12-31T23:59:59.000Z",
  currency: "SYP",
  rentalTotal: "50000.00",
  insuranceTotal: "2500.00",
  deliveryZoneId: "b2000000-0000-4000-8000-000000000001",
  deliveryFee: "5000.00",
  totalAmount: "57500.00",
  technician: {
    requested: false,
    start: null,
    end: null,
    fee: "0.00",
  },
  items: [],
};
