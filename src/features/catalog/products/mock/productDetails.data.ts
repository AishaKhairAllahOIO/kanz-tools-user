import type { CatalogUnit, ProductDetails } from "../types/product.types";
import { SEED_PRODUCTS, SEED_UNITS, SEED_VARIANTS, SEED_CATEGORIES } from "@mock/seed/catalog.seed";
import { mockPhotos } from "@mock/photos";

/** Products, variants and units mirror the demo database (seeds/catalog-demo.sql), photos come from src/assets/images/mock-photos. */
export const mockProductDetails: ProductDetails[] = SEED_PRODUCTS.map((product) => ({
  id: product.id,
  categoryId: product.categoryId,
  name: product.name,
  description: product.description,
  safetyInformation: product.safety,
  media: mockPhotos(product.photo, 1),
  variants: SEED_VARIANTS.filter((variant) => variant.productId === product.id).map((variant) => ({
    id: variant.id,
    productId: variant.productId,
    name: variant.name,
    specifications: variant.specifications,
    insuranceAmount: variant.insurance,
  })),
}));

const categoryById = new Map(SEED_CATEGORIES.map((category) => [category.id, category]));
const productById = new Map(SEED_PRODUCTS.map((product) => [product.id, product]));
const variantById = new Map(SEED_VARIANTS.map((variant) => [variant.id, variant]));

export const mockCatalogUnits: CatalogUnit[] = SEED_UNITS.map((seed) => {
  const variant = variantById.get(seed.variantId)!;
  const product = productById.get(variant.productId)!;
  const category = categoryById.get(product.categoryId);
  return {
    id: seed.id,
    title: seed.title,
    description: seed.description,
    approvalStatus: "APPROVED",
    operationalStatus: "ACTIVE",
    conditionGrade: seed.grade,
    variant: {
      id: variant.id,
      productId: variant.productId,
      name: variant.name,
      specifications: variant.specifications,
      insuranceAmount: variant.insurance,
    },
    rentalPrices: [{ periodUnit: "DAY", amount: seed.price }],
    media: mockPhotos(product.photo, 3),
    product: {
      id: product.id,
      name: product.name,
      categoryId: product.categoryId,
      description: product.description,
      brand: product.brand,
      safetyInformation: product.safety,
      category: category ? { id: category.id, name: category.name, slug: category.slug } : undefined,
    },
  };
});

export const mockCatalogUnitApprovalTimes: Record<string, string> = Object.fromEntries(
  mockCatalogUnits.map((catalogUnit, index) => [
    catalogUnit.id ?? "",
    new Date(Date.UTC(2026, 10, 1, 0, index)).toISOString(),
  ]),
);
