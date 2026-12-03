import type { Money } from "../../core/contracts/product.types";
import type { PaymentMethod } from "../../booking/checkout/types/checkout.types";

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
