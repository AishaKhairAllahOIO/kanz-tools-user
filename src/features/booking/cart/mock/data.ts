import type { Cart } from "../types/cart.types";
import { mockCatalogUnits } from "@features/catalog/products/mock/productDetails.data";
import { mockPackages } from "@features/catalog/packages/mock/data";

export const mockCart: Cart = {
  id: "90000000-0000-4000-8000-000000000001",
  lines: [
    {
      id: "91000000-0000-4000-8000-000000000001",
      lineType: "CURATED",
      package: mockPackages[0],
      items: [
        { id: "92000000-0000-4000-8000-000000000001", unitId: "80000000-0000-4000-8000-000000000002", unit: mockCatalogUnits[1] },
        { id: "92000000-0000-4000-8000-000000000002", unitId: "80000000-0000-4000-8000-000000000003", unit: mockCatalogUnits[2] },
      ],
    },
    {
      id: "91000000-0000-4000-8000-000000000002",
      lineType: "CUSTOM",
      items: [
        { id: "92000000-0000-4000-8000-000000000003", unitId: "80000000-0000-4000-8000-000000000005", unit: mockCatalogUnits[4] },
      ],
    },
  ],
};
