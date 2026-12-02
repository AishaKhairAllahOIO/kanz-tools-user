import type { Money } from "../../core/contracts/product.types";

export type OrderStatus =
  | "PENDING"
  | "ASSIGNED"
  | "SENT"
  | "RECEIVED"
  | "IN_RENTAL"
  | "RETURNED"
  | "QUALITY_CHECKED"
  | "CLOSED"
  | "CANCELLED";

export type PaymentMethod = "CASH" | "ONLINE_MOCK";
export type OrderItemStatus =
  | "PENDING"
  | "PICKUP_PENDING"
  | "IN_TRANSIT"
  | "DELIVERED"
  | "RENTED"
  | "RETURN_PENDING"
  | "RETURNED"
  | "CANCELLED";
export type InsuranceStatus = "PENDING" | "COLLECTED" | "REFUNDED" | "RETAINED";
export type DeliveryTaskStatus = "PENDING" | "ASSIGNED" | "IN_PROGRESS" | "COMPLETED" | "CANCELLED";

export interface OrderAddressSnapshot {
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
}

export interface OrderItemSettlement {
  decision: "GOOD" | "NOT_GOOD";
  amount: Money;
  refundMethod: PaymentMethod | null;
  settledAt: string;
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
  returnTaskStatus: DeliveryTaskStatus | null;
  returnInspectionRecorded: boolean;
  settlement: OrderItemSettlement | null;
}

export interface OrderLine {
  id: string;
  packageId: string | null;
  lineName: string | null;
  packageType: "CURATED" | "CUSTOM";
  rentalStart: string;
  rentalEnd: string;
  deliveryAddressId: string | null;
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
  status: "PENDING" | "PAID" | "FAILED";
  paymentMethod: PaymentMethod;
  amount: Money;
  currency: "SYP";
  paidAt: string | null;
}

export interface Order {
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
  lines?: OrderLine[];
  history?: OrderHistoryEntry[];
  payment?: OrderPayment | null;
}

export interface OrdersParams {
  status?: OrderStatus;
  cursor?: string;
  limit?: number;
}
