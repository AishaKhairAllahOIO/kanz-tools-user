import type { CatalogUnit } from "@features/catalog/products/types/product.types";
import type { Money } from "@shared/utils/formatCurrency";
import type { Package } from "@features/catalog/packages/types/package.types";

export interface CartLineItemInput {
  unitId: string;
}

export interface CartLineInput {
  lineType: "CURATED" | "CUSTOM";
  packageId?: string;
  /** The package is one the client saved (`/account/packages`), not a curated one. */
  customPackage?: boolean;
  items?: CartLineItemInput[];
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
  technicianFee?: Money | null;
}

export interface TechnicianRequest {
  requested: boolean;
  start?: string;
  end?: string;
}
