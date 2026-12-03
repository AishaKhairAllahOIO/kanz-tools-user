import type { InsuranceStatus, OrderItemStatus, OrderStatus, PaymentMethodKind, PaymentStatus } from "../types/order.types";

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  PENDING: "قيد المراجعة",
  ASSIGNED: "تم تعيين المندوب",
  SENT: "في الطريق إليك",
  RECEIVED: "تم الاستلام",
  IN_RENTAL: "قيد الإيجار",
  RETURNED: "تم الإرجاع",
  QUALITY_CHECKED: "تم فحص الأدوات",
  CLOSED: "مكتمل",
  CANCELLED: "ملغي",
};

/** One short sentence under the status, written for the customer. */
export const ORDER_STATUS_HINT: Record<OrderStatus, string> = {
  PENDING: "استلمنا طلبك ونجهّز الأدوات للتوصيل.",
  ASSIGNED: "تم تعيين مندوب لتوصيل الأدوات إلى عنوانك.",
  SENT: "الأدوات في طريقها إليك الآن.",
  RECEIVED: "استلمت الأدوات. نتمنى لك عملًا موفقًا.",
  IN_RENTAL: "الأدوات معك خلال فترة الإيجار المحددة.",
  RETURNED: "استلمنا الأدوات المرتجعة وسنفحصها.",
  QUALITY_CHECKED: "فحصنا الأدوات، وجارٍ إنهاء تسوية التأمين.",
  CLOSED: "اكتمل الطلب وتمت تسوية التأمين.",
  CANCELLED: "تم إلغاء هذا الطلب.",
};

/** The happy path, in order. CANCELLED sits outside it. */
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
  PENDING: "قيد التجهيز",
  PICKUP_PENDING: "بانتظار الاستلام من المخزن",
  IN_TRANSIT: "في الطريق",
  DELIVERED: "تم التسليم",
  RENTED: "قيد الإيجار",
  RETURN_PENDING: "بانتظار الإرجاع",
  RETURNED: "تم الإرجاع",
  CANCELLED: "ملغاة",
};

export const INSURANCE_LABEL: Record<InsuranceStatus, string> = {
  PENDING: "التأمين بانتظار التحصيل",
  COLLECTED: "تم تحصيل التأمين",
  REFUNDED: "أُعيد التأمين",
  RETAINED: "حُجز التأمين",
};

export const PAYMENT_METHOD_LABEL: Record<PaymentMethodKind, string> = {
  CASH: "نقدًا عند الاستلام",
  ONLINE_MOCK: "دفع إلكتروني (تجريبي)",
};

export const PAYMENT_STATUS_LABEL: Record<PaymentStatus, string> = {
  PENDING: "بانتظار الدفع",
  PAID: "تم الدفع",
  FAILED: "فشلت العملية",
};

export const statusLabel = (status: string) => ORDER_STATUS_LABEL[status as OrderStatus] ?? status;
