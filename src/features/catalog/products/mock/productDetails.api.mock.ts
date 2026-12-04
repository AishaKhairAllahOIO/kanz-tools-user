import type { CatalogUnit, ProductDetails } from "../types/product.types";
import { mockCatalogUnits, mockProductDetails } from "./productDetails.data";

const delay = <T>(value: T): Promise<T> =>
  new Promise((resolve) => globalThis.setTimeout(() => resolve(value), 150));

export const productDetailsApiMock = {
  getProduct: async (productId: string): Promise<ProductDetails> => {
    const product = mockProductDetails.find((item) => item.id === productId);
    if (!product) throw new Error("Product not found");
    return delay({ ...product, variants: product.variants?.map((variant) => ({ ...variant })) });
  },
  getVariantUnits: async (variantId: string): Promise<CatalogUnit[]> =>
    delay(mockCatalogUnits.filter((item) => item.variant?.id === variantId).map((item) => ({ ...item }))),
  getUnit: async (unitId: string): Promise<CatalogUnit> => {
    const unit = mockCatalogUnits.find((item) => item.id === unitId);
    if (!unit) throw new Error("Unit not found");
    return delay({ ...unit });
  },
};
