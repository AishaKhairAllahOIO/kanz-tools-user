import type { Product } from "../types/product.types";
import { mockProductDetails } from "./productDetails.data";

export const mockProducts: Product[] = mockProductDetails.map(
  (product) => ({
    id: product.id,
    categoryId: product.categoryId,
    name: product.name,
    description: product.description,
    safetyInformation: product.safetyInformation,
    media: product.media,
  }),
);
