import type { Category } from "../types/category.types";
import { fetchCatalogUnits, unitsToCategories } from "@features/catalog";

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
import { USE_MOCK } from "@app/config/app.config";
import { categoriesApiMock } from "../mock/api.mock";
import { t } from "@shared/i18n";

export const categoriesApi = USE_MOCK ? categoriesApiMock : categoriesApiReal;
