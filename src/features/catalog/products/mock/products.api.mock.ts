import type { CatalogUnit, Product } from "../types/product.types";
import type { ProductsParams } from "../api/products.api";
import { mockProducts } from "./products.data";
import { mockCatalogUnits } from "./productDetails.data";

const delay = <T>(value: T): Promise<T> =>
  new Promise((resolve) => globalThis.setTimeout(() => resolve(value), 150));

export const productsApiMock = {
  getUnits: async (): Promise<CatalogUnit[]> => delay(mockCatalogUnits),

  getAll: async (params: ProductsParams = {}): Promise<Product[]> =>
    delay(mockProducts
      .filter((item) => !params.categoryId || item.categoryId === params.categoryId)
      .map((item) => ({ ...item }))),
};
