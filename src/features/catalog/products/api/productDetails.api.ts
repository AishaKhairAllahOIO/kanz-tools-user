import type {
  CatalogUnit,
  ProductDetails,
} from "../types/product.types";
import { fetchCatalogUnit, fetchCatalogUnits, unitsToProductDetails } from "@features/catalog/api/catalog.api";

export const productDetailsApiReal = {
  getProduct: async (productId: string): Promise<ProductDetails> =>
    unitsToProductDetails(await fetchCatalogUnits(), productId),

  getVariantUnits: async (variantId: string): Promise<CatalogUnit[]> =>
    (await fetchCatalogUnits()).filter((unit) => unit.variant?.id === variantId),

  getUnit: async (unitId: string): Promise<CatalogUnit> => fetchCatalogUnit(unitId),
};
import { selectApi } from "@app/config/selectApi";

export const productDetailsApi = selectApi(productDetailsApiReal, () => import("../mock/productDetails.api.mock").then((m) => m.productDetailsApiMock));
