import type {
  CatalogUnit,
  ProductDetails,
} from "../../../core/contracts/product.types";
import {
  fetchCatalogUnit,
  fetchCatalogUnits,
  unitsToProductDetails,
} from "../../../core/api/catalog.real";

export const productDetailsApiReal = {
  getProduct: async (productId: string): Promise<ProductDetails> =>
    unitsToProductDetails(await fetchCatalogUnits(), productId),

  getVariantUnits: async (variantId: string): Promise<CatalogUnit[]> =>
    (await fetchCatalogUnits()).filter((unit) => unit.variant?.id === variantId),

  getUnit: async (unitId: string): Promise<CatalogUnit> => fetchCatalogUnit(unitId),
};
import { USE_MOCK } from "../../../../shared/config/env";
import { productDetailsApiMock } from "../mock/api.mock";

export const productDetailsApi = USE_MOCK
  ? productDetailsApiMock
  : productDetailsApiReal;
