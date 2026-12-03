import { axiosClient, unwrap } from "../../../shared/api/axiosClient";
import type { ApiSuccess } from "../../../shared/api/api.types";
import { USE_MOCK } from "../../../shared/config/env";

export interface OrderSummary {
  id: string;
  orderNumber?: string | null;
  status: string;
  totalAmount?: string;
  currency?: string;
  technicianRequested?: boolean;
  createdAt?: string;
}

/** A unit the user owns (provider view): includes review and shipment state and private image ids. */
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

interface Page<T> {
  items: T[];
  nextCursor?: string | null;
}

export const accountDataApi = {
  getMyOrders: async (): Promise<OrderSummary[]> => {
    if (USE_MOCK) return [];
    const page = unwrap(await axiosClient.get<ApiSuccess<Page<OrderSummary>>>("/orders"));
    return page.items ?? [];
  },
  getMyUnits: async (): Promise<OwnUnit[]> => {
    if (USE_MOCK) return [];
    const page = unwrap(await axiosClient.get<ApiSuccess<Page<OwnUnit>>>("/units/mine"));
    return page.items ?? [];
  },
};
