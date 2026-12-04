import { useQuery } from "@tanstack/react-query";
import { productsKeys } from "../api/products.keys";
import { productsApi } from "../api/products.api";

export function useCatalogUnits() {
  return useQuery({
    queryKey: productsKeys.units(),
    queryFn: productsApi.getUnits,
  });
}
