import { axiosClient, unwrap } from "../../../../shared/api/axiosClient";
import type { ApiSuccess } from "../../../../shared/api/api.types";
import { PRODUCTS_ENDPOINTS } from "./products.endpoints";
import type { Product } from "../../../core/contracts/product.types";

export interface ProductsParams {
  categoryId?: string;
}

export const productsApiReal = {
  getAll: async (params: ProductsParams = {}): Promise<Product[]> =>
    unwrap(
      await axiosClient.get<ApiSuccess<Product[]>>(
      PRODUCTS_ENDPOINTS.LIST,
      { params },
      ),
    ),
};
import { USE_MOCK } from "../../../../shared/config/env";
import { productsApiMock } from "../mock/api.mock";

export const productsApi = USE_MOCK ? productsApiMock : productsApiReal;