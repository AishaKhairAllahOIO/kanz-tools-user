export type PublicationStatus = "PENDING" | "APPROVED" | "REJECTED";
export type ConditionGrade = "EXCELLENT" | "GOOD" | "FAIR" | "DAMAGED";

export interface PublicationRequest {
  id: string;
  title: string;
  description: string | null;
  conditionGrade: ConditionGrade | null;
  rentalPrice: string;
  status: PublicationStatus;
  rejectionReason: string | null;
  unitId: string | null;
  createdAt: string;
  mediaIds: string[];
}

export interface CreatePublicationInput {
  title: string;
  description?: string;
  conditionGrade?: ConditionGrade;
  rentalPrice: number;
  mediaIds: string[];
}

export interface OwnerEarnings {
  totals: { pending: string; approved: string; processing: string; paid: string; failed: string };
  payouts: Array<{ id: string; amount: string; currency?: string; status: string; createdAt: string }>;
  nextCursor: string | null;
}

export interface OwnUnit {
  id: string;
  title?: string | null;
  description?: string | null;
  rentalPrice: string;
  approvalStatus: "DRAFT" | "PENDING_REVIEW" | "APPROVED" | "REJECTED";
  operationalStatus: "ACTIVE" | "MAINTENANCE" | "UNAVAILABLE" | "RETIRED";
  shipmentStatus?: "NOT_APPROVED" | "PENDING_SHIPMENT" | "IN_TRANSIT" | "RECEIVED";
  conditionGrade?: "EXCELLENT" | "GOOD" | "FAIR" | "DAMAGED" | null;
  rejectionReason?: string | null;
  variant?: { name?: string } | null;
  media?: Array<{ id: string }>;
}
