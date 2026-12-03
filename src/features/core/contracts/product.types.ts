export interface Product {
  id: string;
  categoryId: string;
  name: string;
  description?: string | null;
  safetyInformation?: string | null;
  media?: Media[];
}

export interface ProductDetails extends Product {
  variants?: ProductVariant[];
}

export interface ProductVariant {
  id: string;
  productId: string;
  name: string;
  specifications?: Record<string, unknown>;
  insuranceAmount?: Money;
}

export interface Media {
  id?: string;
  url?: string;
  mediaType?: "IMAGE" | "VIDEO";
  fileName?: string;
}

export type Money = string;

export interface RentalPrice {
  id?: string;
  periodUnit: "HOUR" | "DAY";
  amount: Money;
}

export interface CatalogUnit {
  id?: string;
  providerId?: string;
  variant?: ProductVariant;
  title?: string;
  description?: string;
  approvalStatus?:
    | "DRAFT"
    | "PENDING_REVIEW"
    | "PENDING_VERIFICATION"
    | "APPROVED"
    | "REJECTED";
  conditionGrade?: "EXCELLENT" | "GOOD" | "FAIR" | "DAMAGED";
  operationalStatus?: "ACTIVE" | "MAINTENANCE" | "UNAVAILABLE" | "RETIRED";
  rejectionReason?: string | null;
  rentalPrices?: RentalPrice[];
  media?: Media[];
  providerDisplayName?: string;
  product?: {
    id: string;
    name: string;
    categoryId: string;
    description?: string | null;
    brand?: string | null;
    safetyInformation?: string | null;
    category?: { id: string; name: string; slug: string };
  };
}