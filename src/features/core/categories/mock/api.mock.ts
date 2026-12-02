import type { Category } from "../../contracts/category.types";
import { mockCategories } from "./data";

const delay = <T>(value: T): Promise<T> =>
  new Promise((resolve) => globalThis.setTimeout(() => resolve(value), 150));

export const categoriesApiMock = {
  getAll: async (): Promise<Category[]> => delay(mockCategories.map((item) => ({ ...item }))),
  getById: async (categoryId: string): Promise<Category> => {
    const category = mockCategories.find((item) => item.id === categoryId);
    if (!category) throw new Error("Category not found");
    return delay({ ...category });
  },
};
