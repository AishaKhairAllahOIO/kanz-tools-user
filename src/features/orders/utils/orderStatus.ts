import type { InsuranceStatus, OrderItemStatus, OrderStatus, PaymentMethodKind, PaymentStatus } from "../types/order.types";
import { t } from "@shared/i18n";

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  PENDING: t("orders:status.order.PENDING"),
  ASSIGNED: t("orders:status.order.ASSIGNED"),
  SENT: t("orders:status.order.SENT"),
  RECEIVED: t("orders:status.order.RECEIVED"),
  IN_RENTAL: t("orders:status.order.IN_RENTAL"),
  RETURNED: t("orders:status.order.RETURNED"),
  QUALITY_CHECKED: t("orders:status.order.QUALITY_CHECKED"),
  CLOSED: t("orders:status.order.CLOSED"),
  CANCELLED: t("orders:status.order.CANCELLED"),
};

export const ORDER_STATUS_HINT: Record<OrderStatus, string> = {
  PENDING: t("orders:status.hint.PENDING"),
  ASSIGNED: t("orders:status.hint.ASSIGNED"),
  SENT: t("orders:status.hint.SENT"),
  RECEIVED: t("orders:status.hint.RECEIVED"),
  IN_RENTAL: t("orders:status.hint.IN_RENTAL"),
  RETURNED: t("orders:status.hint.RETURNED"),
  QUALITY_CHECKED: t("orders:status.hint.QUALITY_CHECKED"),
  CLOSED: t("orders:status.hint.CLOSED"),
  CANCELLED: t("orders:status.hint.CANCELLED"),
};

export const ORDER_STEPS: readonly OrderStatus[] = [
  "PENDING", "ASSIGNED", "SENT", "RECEIVED", "IN_RENTAL", "RETURNED", "QUALITY_CHECKED", "CLOSED",
];

export type StatusTone = "wait" | "active" | "done" | "bad";

export function orderTone(status: OrderStatus): StatusTone {
  if (status === "CANCELLED") return "bad";
  if (status === "CLOSED") return "done";
  if (status === "PENDING") return "wait";
  return "active";
}

export const isOrderFinished = (status: OrderStatus) => status === "CLOSED" || status === "CANCELLED";

export const ITEM_STATUS_LABEL: Record<OrderItemStatus, string> = {
  PENDING: t("orders:status.item.PENDING"),
  PICKUP_PENDING: t("orders:status.item.PICKUP_PENDING"),
  IN_TRANSIT: t("orders:status.item.IN_TRANSIT"),
  DELIVERED: t("orders:status.item.DELIVERED"),
  RENTED: t("orders:status.item.RENTED"),
  RETURN_PENDING: t("orders:status.item.RETURN_PENDING"),
  RETURNED: t("orders:status.item.RETURNED"),
  CANCELLED: t("orders:status.item.CANCELLED"),
};

export const INSURANCE_LABEL: Record<InsuranceStatus, string> = {
  PENDING: t("orders:status.insurance.PENDING"),
  COLLECTED: t("orders:status.insurance.COLLECTED"),
  REFUNDED: t("orders:status.insurance.REFUNDED"),
  RETAINED: t("orders:status.insurance.RETAINED"),
};

export const PAYMENT_METHOD_LABEL: Record<PaymentMethodKind, string> = {
  CASH: t("orders:status.method.CASH"),
  ONLINE_MOCK: t("orders:status.method.ONLINE_MOCK"),
};

export const PAYMENT_STATUS_LABEL: Record<PaymentStatus, string> = {
  PENDING: t("orders:status.payment.PENDING"),
  PAID: t("orders:status.payment.PAID"),
  FAILED: t("orders:status.payment.FAILED"),
};
