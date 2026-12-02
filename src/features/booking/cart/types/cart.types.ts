import type { CatalogUnit } from "../../../core/contracts/product.types";
import type { Package } from "../../../core/contracts/package.types";

export interface CartLineItemInput {
  unitId: string;
}

export interface CartLineInput {
  lineType: "CURATED" | "CUSTOM";
  packageId?: string;
  items?: CartLineItemInput[];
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
}
