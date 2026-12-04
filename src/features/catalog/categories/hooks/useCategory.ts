import { useQuery } from "@tanstack/react-query";
import { categoriesKeys } from "../api/categories.keys";
import { categoriesApi } from "../api/categories.api";

export function useCategory(categoryId: string) {
  return useQuery({
    queryKey: categoriesKeys.detail(categoryId),
    queryFn: () => categoriesApi.getById(categoryId),
    enabled: Boolean(categoryId),
  });
}
