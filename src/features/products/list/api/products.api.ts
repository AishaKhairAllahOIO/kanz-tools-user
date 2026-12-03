import type { CatalogUnit, Product } from "../../../core/contracts/product.types";
import { fetchCatalogUnits, unitsToProducts } from "../../../core/api/catalog.real";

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
import { USE_MOCK } from "../../../../shared/config/env";
import { productsApiMock } from "../mock/api.mock";

export const productsApi = USE_MOCK ? productsApiMock : productsApiReal;
