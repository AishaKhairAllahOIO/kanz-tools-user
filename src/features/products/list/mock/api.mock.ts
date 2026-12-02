import type { Product } from "../../../core/contracts/product.types";
import type { ProductsParams } from "../api/products.api";
import { mockProducts } from "./data";

const delay = <T>(value: T): Promise<T> =>
  new Promise((resolve) => globalThis.setTimeout(() => resolve(value), 150));

export const productsApiMock = {
  getAll: async (params: ProductsParams = {}): Promise<Product[]> =>
    delay(mockProducts
      .filter((item) => !params.categoryId || item.categoryId === params.categoryId)
      .map((item) => ({ ...item }))),
};
