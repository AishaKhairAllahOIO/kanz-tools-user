import type { Money } from "../../../core/contracts/product.types";
import type { PaymentMethod } from "../../../orders/types/order.types";

export interface QuotedOrderItem {
  id: string;
  cartLineId: string;
  unitId: string;
  variantId: string;
  ownerUserId: string | null;
  rentalStart: string | null;
  rentalEnd: string | null;
  deliveryAddress: {
    id: string;
    label: string | null;
    recipientName: string | null;
    recipientPhone: string | null;
    country: string | null;
    city: string;
    area: string;
    street: string | null;
    building: string | null;
    floor: string | null;
    apartment: string | null;
    latitude: string | null;
    longitude: string | null;
    additionalDirections: string | null;
  } | null;
  rentalAmount: Money;
  insuranceAmount: Money;
  commissionRate: string;
  platformCommission: Money;
  ownerAmount: Money;
}

export interface CheckoutQuote {
  id: string;
  cartId: string;
  status: "PENDING" | "CONFIRMED" | "EXPIRED" | "CANCELLED";
  currency: "SYP";
  expiresAt: string | null;
  rentalTotal: Money;
  insuranceTotal: Money;
  deliveryZoneId: string;
  deliveryFee: Money;
  totalAmount: Money;
  technician: {
    requested: boolean;
    start: string | null;
    end: string | null;
    fee: Money;
  };
  items: QuotedOrderItem[];
}

export interface ConfirmOrderRequest {
  paymentMethod: PaymentMethod;
}

export interface CheckoutOrderConfirmation {
  orderId: string;
  quoteId: string;
  orderNumber: string;
  status: "PENDING";
  payment: {
    id: string;
    method: PaymentMethod;
    amount: Money;
    currency: "SYP";
    status: "PENDING";
  };
}

export interface ConfirmOrderVariables {
  quoteId: string;
  payload: ConfirmOrderRequest;
  idempotencyKey?: string;
}

export type ConfirmCheckoutResponse = CheckoutOrderConfirmation;
