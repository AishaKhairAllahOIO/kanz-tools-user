import type { Money } from "../../core/contracts/product.types";

/** Mirrors the backend contract (customer-orders.openapi.ts). */
export type OrderStatus =
  | "PENDING" | "ASSIGNED" | "SENT" | "RECEIVED" | "IN_RENTAL"
  | "RETURNED" | "QUALITY_CHECKED" | "CLOSED" | "CANCELLED";
export type OrderItemStatus =
  | "PENDING" | "PICKUP_PENDING" | "IN_TRANSIT" | "DELIVERED" | "RENTED"
  | "RETURN_PENDING" | "RETURNED" | "CANCELLED";
export type InsuranceStatus = "PENDING" | "COLLECTED" | "REFUNDED" | "RETAINED";
export type PaymentStatus = "PENDING" | "PAID" | "FAILED";
export type PaymentMethodKind = "CASH" | "ONLINE_MOCK";

export interface OrderSummary {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  rentalTotal: Money;
  insuranceTotal: Money;
  deliveryZoneId: string;
  deliveryFee: Money;
  technicianRequested: boolean;
  technicianFee: Money;
  totalAmount: Money;
  currency: "SYP";
  createdAt: string;
  confirmedAt: string | null;
  completedAt: string | null;
}

export interface OrderItem {
  id: string;
  unitId: string;
  variantId: string;
  status: OrderItemStatus;
  rentalStart: string;
  rentalEnd: string;
  rentalPrice: Money;
  insuranceAmount: Money;
  insuranceStatus: InsuranceStatus;
  returnTaskStatus: string | null;
  returnInspectionRecorded: boolean;
  settlement: {
    decision: "GOOD" | "NOT_GOOD";
    amount: Money;
    refundMethod: PaymentMethodKind | null;
    settledAt: string;
  } | null;
}

export interface OrderAddressSnapshot {
  id: string;
  label: string | null;
  recipientName: string | null;
  recipientPhone: string | null;
  city: string;
  area: string;
  street: string | null;
  building: string | null;
  floor: string | null;
  apartment: string | null;
  additionalDirections: string | null;
}

export interface OrderLine {
  id: string;
  packageId: string | null;
  lineName: string | null;
  packageType: "CURATED" | "CUSTOM";
  rentalStart: string;
  rentalEnd: string;
  deliveryAddressSnapshot: OrderAddressSnapshot | null;
  items: OrderItem[];
}

export interface OrderHistoryEntry {
  id: string;
  fromStatus: OrderStatus | null;
  toStatus: OrderStatus;
  createdAt: string;
}

export interface OrderPayment {
  id: string;
  status: PaymentStatus;
  paymentMethod: PaymentMethodKind;
  amount: Money;
  currency: "SYP";
  paidAt: string | null;
}

export interface OrderDetail extends OrderSummary {
  lines: OrderLine[];
  history: OrderHistoryEntry[];
  payment: OrderPayment | null;
}

export interface OrderPage {
  items: OrderSummary[];
  nextCursor: string | null;
}
