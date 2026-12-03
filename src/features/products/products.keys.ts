import type { ProductsParams } from "./list/api/products.api";

export const productsKeys = {
  all: ["products"] as const,
  list: (params: ProductsParams) =>
    [...productsKeys.all, "list", params] as const,
  units: () => [...productsKeys.all, "units"] as const,
  detail: (productId: string) =>
    [...productsKeys.all, "detail", productId] as const,
  variantUnits: (variantId: string) =>
    [...productsKeys.all, "variant-units", variantId] as const,
  unit: (unitId: string) =>
    [...productsKeys.all, "unit", unitId] as const,
} as const;
