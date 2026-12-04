import type { Money } from "@features/catalog/products";
import type { PaymentMethod } from "@features/booking/checkout";

export interface Payment {
  id: string;
  orderId: string;
  amount: Money;
  currency: "SYP";
  paymentMethod: PaymentMethod;
  status: "PENDING" | "PAID" | "FAILED";
  transactionReference: string | null;
  paidAt: string | null;
}

export interface OnlineMockPaymentConfirmation extends Omit<Payment, "paymentMethod" | "status"> {
  paymentMethod: "ONLINE_MOCK";
  status: "PAID";
}
