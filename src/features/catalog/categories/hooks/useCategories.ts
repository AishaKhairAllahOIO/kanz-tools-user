import { useQuery } from "@tanstack/react-query";
import { categoriesKeys } from "../api/categories.keys";
import { categoriesApi } from "../api/categories.api";

export function useCategories() {
  return useQuery({
    queryKey: categoriesKeys.list(),
    queryFn: categoriesApi.getAll,
  });
}