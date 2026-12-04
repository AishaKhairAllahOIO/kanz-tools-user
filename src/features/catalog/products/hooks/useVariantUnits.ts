import { useQuery } from "@tanstack/react-query";
import { productsKeys } from "../api/products.keys";
import { productDetailsApi } from "../api/productDetails.api";

export function useVariantUnits(
  variantId: string,
) {
  return useQuery({
    queryKey: productsKeys.variantUnits(variantId),
    queryFn: () => productDetailsApi.getVariantUnits(variantId),
    enabled: Boolean(variantId),
  });
}
