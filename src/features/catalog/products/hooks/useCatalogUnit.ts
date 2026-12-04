import { useQuery } from "@tanstack/react-query";
import { productsKeys } from "../api/products.keys";
import { productDetailsApi } from "../api/productDetails.api";

export function useCatalogUnit(unitId: string) {
  return useQuery({
    queryKey: productsKeys.unit(unitId),
    queryFn: () => productDetailsApi.getUnit(unitId),
    enabled: Boolean(unitId),
  });
}
