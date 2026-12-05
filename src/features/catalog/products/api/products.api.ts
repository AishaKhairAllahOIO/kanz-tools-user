import type { CatalogUnit, Product } from "../types/product.types";
import { fetchCatalogUnits, unitsToProducts } from "@features/catalog/api/catalog.api";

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
import { selectApi } from "@app/config/selectApi";

export const productsApi = selectApi(productsApiReal, () => import("../mock/products.api.mock").then((m) => m.productsApiMock));
