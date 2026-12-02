import type { Product } from "../../details/api/../../../core/contracts/product.types";
import { mockProductDetails } from "../../details/mock/data";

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
