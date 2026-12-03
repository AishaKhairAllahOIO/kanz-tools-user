import { useQuery } from "@tanstack/react-query";
import { productsKeys } from "../../products.keys";
import { productsApi } from "../api/products.api";

/** Every rentable unit in the public catalog. */
export function useCatalogUnits() {
  return useQuery({
    queryKey: productsKeys.units(),
    queryFn: productsApi.getUnits,
  });
}
