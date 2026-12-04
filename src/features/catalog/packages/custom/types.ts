export interface CustomPackageItem {
  id: string;
  variantId: string;
  quantity: number;
  notes?: string | null;
}

/** A package a client assembled and saved (`/account/packages`); only its owner can see it. */
export interface CustomPackage {
  id: string;
  name: string;
  description?: string | null;
  isActive: boolean;
  items: CustomPackageItem[];
}

export interface CustomPackageInput {
  name: string;
  description?: string;
  items: Array<{ variantId: string; quantity: number }>;
}
