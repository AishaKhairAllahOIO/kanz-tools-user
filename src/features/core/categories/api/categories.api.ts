import type { Category } from "../../contracts/category.types";
import { fetchCatalogUnits, unitsToCategories } from "../../api/catalog.real";

export const categoriesApiReal = {
  getAll: async (): Promise<Category[]> => unitsToCategories(await fetchCatalogUnits()),

  getById: async (categoryId: string): Promise<Category> => {
    const category = unitsToCategories(await fetchCatalogUnits()).find(
      (item) => item.id === categoryId,
    );
    if (!category) throw new Error("الفئة غير متاحة حاليًا.");
    return category;
  },
};
import { USE_MOCK } from "../../../../shared/config/env";
import { categoriesApiMock } from "../mock/api.mock";

export const categoriesApi = USE_MOCK ? categoriesApiMock : categoriesApiReal;
