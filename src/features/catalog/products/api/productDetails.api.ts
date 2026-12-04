import type {
  CatalogUnit,
  ProductDetails,
} from "../types/product.types";
import {
  fetchCatalogUnit,
  fetchCatalogUnits,
  unitsToProductDetails,
} from "@features/catalog";

export const productDetailsApiReal = {
  getProduct: async (productId: string): Promise<ProductDetails> =>
    unitsToProductDetails(await fetchCatalogUnits(), productId),

  getVariantUnits: async (variantId: string): Promise<CatalogUnit[]> =>
    (await fetchCatalogUnits()).filter((unit) => unit.variant?.id === variantId),

  getUnit: async (unitId: string): Promise<CatalogUnit> => fetchCatalogUnit(unitId),
};
import { USE_MOCK } from "@app/config/app.config";
import { productDetailsApiMock } from "../mock/productDetails.api.mock";

export const productDetailsApi = USE_MOCK
  ? productDetailsApiMock
  : productDetailsApiReal;
