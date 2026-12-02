import type { Money } from "../../core/contracts/product.types";

export type PublicationRequestStatus = "PENDING" | "APPROVED" | "REJECTED";

export interface PublicationRequest {
  id: string;
  status: PublicationRequestStatus;
  title?: string;
  description?: string | null;
  conditionGrade?: "EXCELLENT" | "GOOD" | "FAIR" | "DAMAGED";
  rejectionReason?: string | null;
  createdAt?: string;
}

export interface OwnerEarnings {
  totals: {
    pending?: Money;
    approved?: Money;
    processing?: Money;
    paid?: Money;
    failed?: Money;
  };
  payouts: Array<{
    id?: string;
    amount?: Money;
    currency?: string;
    payoutMethod?: "CASH" | "BANK_TRANSFER" | "ONLINE_MOCK";
    status?: "PENDING" | "APPROVED" | "PROCESSING" | "PAID" | "FAILED";
    paymentReference?: string | null;
    createdAt?: string;
  }>;
  nextCursor: string | null;
}

