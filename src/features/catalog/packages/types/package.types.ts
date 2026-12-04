import type { Money } from "@features/catalog/products/types/product.types";

export interface Package {
  id?: string;
  name?: string;
  description?: string;
  packageType?: "CURATED";
  supportsTechnician?: boolean;
  technicianFee?: Money;
  items?: PackageItem[];
}

export interface PackageItem {
  id?: string;
  variantId: string;
  quantity: number;
  specifications?: Record<string, unknown>;
}