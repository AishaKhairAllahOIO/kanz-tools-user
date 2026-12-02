import type { Money } from "../../core/contracts/product.types";
import type { PaymentMethod } from "../../orders/types/order.types";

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
