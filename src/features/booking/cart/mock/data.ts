import type { Cart } from "../types/cart.types";
import { mockCatalogUnits } from "@features/catalog/products/mock/productDetails.data";
import { mockPackages } from "@features/catalog/packages/mock/data";

const unitByVariant = (variantId: string) => mockCatalogUnits.find((unit) => unit.variant?.id === variantId)!;
const homePackage = mockPackages[0];
const homeItems = (homePackage.items ?? []).map((entry, index) => {
  const unit = unitByVariant(entry.variantId);
  return { id: `92000000-0000-4000-8000-00000000000${index + 1}`, unitId: unit.id ?? "", unit };
});
const mower = unitByVariant("e0000000-0000-4000-8000-000000000007");

export const mockCart: Cart = {
  id: "90000000-0000-4000-8000-000000000001",
  lines: [
    { id: "91000000-0000-4000-8000-000000000001", lineType: "CURATED", package: homePackage, items: homeItems },
    { id: "91000000-0000-4000-8000-000000000002", lineType: "CUSTOM", items: [{ id: "92000000-0000-4000-8000-000000000009", unitId: mower.id ?? "", unit: mower }] },
  ],
};
