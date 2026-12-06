import { useQuery } from "@tanstack/react-query";
import { productsKeys } from "../api/products.keys";
import {
  productsApi,
  type ProductsParams,
} from "../api/products.api";

export function useProducts(params: ProductsParams = {}, options: { enabled?: boolean } = {}) {
  return useQuery({
    queryKey: productsKeys.list(params),
    queryFn: () => productsApi.getAll(params),
    enabled: options.enabled ?? true,
    // Keep showing the previous results while a new filter/search loads (no flash of an empty list).
    placeholderData: (previous) => previous,
  });
}