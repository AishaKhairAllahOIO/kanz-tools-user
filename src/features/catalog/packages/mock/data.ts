import type { Package } from "../types/package.types";
import { SEED_PACKAGES } from "@mock/seed/catalog.seed";

/** Same packages as the demo database; the technician fee matches technician_fee_settings (25,000). */
export const mockPackages: Package[] = SEED_PACKAGES.map((item) => ({
  id: item.id,
  name: item.name,
  description: item.description,
  packageType: "CURATED",
  supportsTechnician: item.technician,
  ...(item.technician ? { technicianFee: "25000.00" } : {}),
  items: item.items.map((entry) => ({ id: entry.id, variantId: entry.variantId, quantity: entry.quantity })),
}));
