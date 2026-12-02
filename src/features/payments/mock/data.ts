import type { Payment } from "../types/payment.types";

export const mockPayments: Payment[] = [
  {
    id: "d0000000-0000-4000-8000-000000000001",
    orderId: "a0000000-0000-4000-8000-000000000001",
    amount: "230000.00",
    currency: "SYP",
    paymentMethod: "CASH",
    status: "PENDING",
    paidAt: null,
    transactionReference: null,
  },
  {
    id: "d0000000-0000-4000-8000-000000000002",
    orderId: "a0000000-0000-4000-8000-000000000002",
    amount: "213000.00",
    currency: "SYP",
    paymentMethod: "ONLINE_MOCK",
    status: "PAID",
    paidAt: "2026-11-27T14:10:00.000Z",
    transactionReference: "MOCK-2038",
  },
  {
    id: "d0000000-0000-4000-8000-000000000003",
    orderId: "a0000000-0000-4000-8000-000000000003",
    amount: "132000.00",
    currency: "SYP",
    paymentMethod: "CASH",
    status: "PAID",
    paidAt: "2026-11-10T11:30:00.000Z",
    transactionReference: null,
  },
];
