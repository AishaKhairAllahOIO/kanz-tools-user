import { axiosClient, unwrap } from "../../../../shared/api/axiosClient";
import type { ApiSuccess } from "../../../../shared/api/api.types";
import { CATEGORIES_ENDPOINTS } from "./categories.endpoints";
import type { Category } from "../../contracts/category.types";

export const categoriesApiReal = {
  getAll: async (): Promise<Category[]> =>
    unwrap(
      await axiosClient.get<ApiSuccess<Category[]>>(CATEGORIES_ENDPOINTS.LIST),
    ),

  getById: async (categoryId: string): Promise<Category> =>
    unwrap(
      await axiosClient.get<ApiSuccess<Category>>(
        CATEGORIES_ENDPOINTS.DETAILS(categoryId),
      ),
    ),
};
import { USE_MOCK } from "../../../../shared/config/env";
import { categoriesApiMock } from "../mock/api.mock";

export const categoriesApi = USE_MOCK ? categoriesApiMock : categoriesApiReal;