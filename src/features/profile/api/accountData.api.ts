import { axiosClient, unwrap } from "../../../shared/api/axiosClient";
import type { ApiSuccess } from "../../../shared/api/api.types";
import { USE_MOCK } from "../../../shared/config/env";
import type { CatalogUnit } from "../../core/contracts/product.types";

export interface OrderSummary {
  id: string;
  orderNumber?: string | null;
  status: string;
  totalAmount?: string;
  currency?: string;
  technicianRequested?: boolean;
  createdAt?: string;
}

interface Page<T> {
  items: T[];
  nextCursor?: string | null;
}

/** Real endpoints only (GET /orders, GET /units/mine); in mock mode the lists are simply empty. */
export const accountDataApi = {
  getMyOrders: async (): Promise<OrderSummary[]> => {
    if (USE_MOCK) return [];
    const page = unwrap(await axiosClient.get<ApiSuccess<Page<OrderSummary>>>("/orders"));
    return page.items ?? [];
  },
  getMyUnits: async (): Promise<CatalogUnit[]> => {
    if (USE_MOCK) return [];
    const page = unwrap(await axiosClient.get<ApiSuccess<Page<CatalogUnit>>>("/units/mine"));
    return page.items ?? [];
  },
};
