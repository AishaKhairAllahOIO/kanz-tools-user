import type { CatalogUnit, Product } from "../types/product.types";
import { fetchCatalogUnits, unitsToProducts } from "@features/catalog";

export interface ProductsParams {
  categoryId?: string;
}

export const productsApiReal = {
  getUnits: (): Promise<CatalogUnit[]> => fetchCatalogUnits(),

  getAll: async (params: ProductsParams = {}): Promise<Product[]> => {
    const products = unitsToProducts(await fetchCatalogUnits());
    return params.categoryId
      ? products.filter((product) => product.categoryId === params.categoryId)
      : products;
  },
};
import { USE_MOCK } from "@app/config/app.config";
import { productsApiMock } from "../mock/products.api.mock";

export const productsApi = USE_MOCK ? productsApiMock : productsApiReal;
