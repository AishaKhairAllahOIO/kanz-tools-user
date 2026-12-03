import type { CatalogUnit } from "../../../core/contracts/product.types";
import type { Money } from "../../../../shared/utils/formatCurrency";
import type { Package } from "../../../core/contracts/package.types";

export interface CartLineItemInput {
  unitId: string;
}

export interface CartLineInput {
  lineType: "CURATED" | "CUSTOM";
  packageId?: string;
  items?: CartLineItemInput[];
  /** ISO date-times. Optional: checkout lets the user change them. */
  rentalStart?: string;
  rentalEnd?: string;
}

export interface CartItemUpdate {
  startAt?: string;
  endAt?: string;
  addressId?: string;
}

export interface CartLineItem extends CartLineItemInput {
  id?: string;
  unit?: CatalogUnit;
  startAt?: string;
  endAt?: string;
  addressId?: string;
}

export interface CartLine {
  id?: string;
  lineType?: "CURATED" | "CUSTOM";
  package?: Package | null;
  items?: CartLineItem[];
}

export interface Cart {
  id?: string;
  lines?: CartLine[];
  technicianRequested?: boolean;
  technicianStartAt?: string | null;
  technicianEndAt?: string | null;
  /** Fee of the active technician setting; null when none is configured. */
  technicianFee?: Money | null;
}

export interface TechnicianRequest {
  requested: boolean;
  /** ISO date-times, required when `requested` is true. */
  start?: string;
  end?: string;
}
