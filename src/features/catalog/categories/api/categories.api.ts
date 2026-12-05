import type { Category } from "../types/category.types";
import { fetchCatalogUnits, unitsToCategories } from "@features/catalog/api/catalog.api";

export const categoriesApiReal = {
  getAll: async (): Promise<Category[]> => unitsToCategories(await fetchCatalogUnits()),

  getById: async (categoryId: string): Promise<Category> => {
    const category = unitsToCategories(await fetchCatalogUnits()).find(
      (item) => item.id === categoryId,
    );
    if (!category) throw new Error(t("catalog:errors.categoryUnavailable"));
    return category;
  },
};
import { selectApi } from "@app/config/selectApi";
import { t } from "@shared/i18n";

export const categoriesApi = selectApi(categoriesApiReal, () => import("../mock/api.mock").then((m) => m.categoriesApiMock));
