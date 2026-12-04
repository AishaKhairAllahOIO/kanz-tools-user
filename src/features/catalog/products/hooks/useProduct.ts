import { useQuery } from "@tanstack/react-query";
import { productsKeys } from "../api/products.keys";
import { productDetailsApi } from "../api/productDetails.api";

export function useProduct(productId: string) {
  return useQuery({
    queryKey: productsKeys.detail(productId),
    queryFn: () => productDetailsApi.getProduct(productId),
    enabled: Boolean(productId),
  });
}
