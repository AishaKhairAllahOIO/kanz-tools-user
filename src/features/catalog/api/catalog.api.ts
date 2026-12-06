import { toLatinDigits } from "@shared/utils/local";
import { CATALOG_ENDPOINTS } from "./catalog.endpoints";
import { axiosClient, unwrap } from "@shared/api/AxiosClient";
import type { ApiSuccess } from "@shared/api/api.types";
import { mediaUrl } from "@shared/media/media.utils";
import type { RawMedia } from "@shared/media/media.types";
import type { Category } from "@features/catalog/categories/types/category.types";
import type { Package } from "@features/catalog/packages/types/package.types";
import type {
  CatalogUnit,
  Product,
  ProductDetails,
  ProductVariant,
} from "@features/catalog/products/types/product.types";
import { t } from "@shared/i18n";
import { USE_MOCK } from "@app/config/app.config";

const mockCatalog = () => import("@features/catalog/products/mock/productDetails.data");
const mockPackageData = () => import("@features/catalog/packages/mock/data");
const notFoundInMock = (what: string) => new Error(`${what} not found (mock data)`);

interface CursorPage<T> {
  items: T[];
  nextCursor: string | null;
}

interface RawCategory {
  id: string;
  name: string;
  slug?: string | null;
  description?: string | null;
  isActive?: boolean;
}

interface RawProduct {
  id: string;
  categoryId: string;
  name: string;
  description?: string | null;
  brand?: string | null;
  safetyInstructions?: string | null;
  category?: RawCategory | null;
}

interface RawVariant {
  id: string;
  productId: string;
  name: string;
  specifications?: Record<string, unknown> | null;
}

export interface RawUnit {
  id: string;
  variantId: string;
  title?: string | null;
  description?: string | null;
  rentalPrice: string;
  approvalStatus?: CatalogUnit["approvalStatus"];
  operationalStatus?: CatalogUnit["operationalStatus"];
  conditionGrade?: CatalogUnit["conditionGrade"] | null;
  variant?: RawVariant | null;
  product?: RawProduct | null;
  media?: RawMedia[] | null;
}

interface RawPackage {
  id: string;
  name: string;
  description?: string | null;
  packageType?: "CURATED" | "CUSTOM";
  technicianServiceAvailable?: boolean;
  items?: Array<{ id: string; variantId: string; quantity: number }>;
}

const MAX_PAGES = 10;

async function fetchAllPages<T>(path: string): Promise<T[]> {
  const all: T[] = [];
  let cursor: string | null = null;
  for (let page = 0; page < MAX_PAGES; page += 1) {
    const response = await axiosClient.get<ApiSuccess<CursorPage<T>>>(path, {
      params: { pageSize: 100, ...(cursor ? { cursor } : {}) },
    });
    const data: CursorPage<T> = unwrap(response);
    all.push(...data.items);
    cursor = data.nextCursor;
    if (!cursor) break;
  }
  return all;
}

export function mapUnit(raw: RawUnit): CatalogUnit {
  const variant: ProductVariant | undefined = raw.variant
    ? {
        id: raw.variant.id,
        productId: raw.variant.productId,
        name: toLatinDigits(raw.variant.name),
        specifications: raw.variant.specifications ?? undefined,
      }
    : undefined;
  return {
    id: raw.id,
    title: toLatinDigits(raw.title ?? raw.variant?.name ?? raw.product?.name),
    description: raw.description ?? undefined,
    approvalStatus: raw.approvalStatus,
    operationalStatus: raw.operationalStatus,
    conditionGrade: raw.conditionGrade ?? undefined,
    variant,
    rentalPrices: [{ periodUnit: "DAY", amount: raw.rentalPrice }],
    media: (raw.media ?? []).map((item) => ({ id: item.id, url: mediaUrl(item), mediaType: "IMAGE" as const })),
    product: raw.product
      ? {
          id: raw.product.id,
          name: toLatinDigits(raw.product.name),
          categoryId: raw.product.categoryId,
          description: raw.product.description ?? null,
          brand: raw.product.brand ?? null,
          safetyInformation: raw.product.safetyInstructions ?? null,
          category: raw.product.category
            ? {
                id: raw.product.category.id,
                name: raw.product.category.name,
                slug: raw.product.category.slug ?? raw.product.category.id,
              }
            : undefined,
        }
      : undefined,
  };
}

let unitsCache: { at: number; promise: Promise<CatalogUnit[]> } | null = null;

export function fetchCatalogUnits(): Promise<CatalogUnit[]> {
  if (USE_MOCK) return mockCatalog().then((m) => m.mockCatalogUnits);
  const now = Date.now();
  if (unitsCache && now - unitsCache.at < 15_000) return unitsCache.promise;
  const promise = fetchAllPages<RawUnit>(CATALOG_ENDPOINTS.units).then((units) => units.map(mapUnit));
  unitsCache = { at: now, promise };
  promise.catch(() => {
    if (unitsCache?.promise === promise) unitsCache = null;
  });
  return promise;
}

export async function fetchCatalogUnitsPreview(limit: number): Promise<CatalogUnit[]> {
  if (USE_MOCK) return (await mockCatalog()).mockCatalogUnits.slice(0, limit);
  if (unitsCache && Date.now() - unitsCache.at < 15_000) return (await unitsCache.promise).slice(0, limit);
  const response = await axiosClient.get<ApiSuccess<CursorPage<RawUnit>>>(CATALOG_ENDPOINTS.units, { params: { pageSize: limit } });
  return unwrap(response).items.slice(0, limit).map(mapUnit);
}

export async function fetchCatalogUnit(unitId: string): Promise<CatalogUnit> {
  if (USE_MOCK) {
    const found = (await mockCatalog()).mockCatalogUnits.find((unit) => unit.id === unitId);
    if (!found) throw notFoundInMock("Unit");
    return found;
  }
  return mapUnit(unwrap(await axiosClient.get<ApiSuccess<RawUnit>>(CATALOG_ENDPOINTS.unit(unitId))));
}

export function mapPackage(raw: RawPackage): Package {
  return {
    id: raw.id,
    name: raw.name,
    description: raw.description ?? undefined,
    packageType: "CURATED",
    supportsTechnician: Boolean(raw.technicianServiceAvailable),
    items: (raw.items ?? []).map((item) => ({
      id: item.id,
      variantId: item.variantId,
      quantity: item.quantity,
    })),
  };
}

export async function fetchPackages(): Promise<Package[]> {
  if (USE_MOCK) return (await mockPackageData()).mockPackages;
  return (await fetchAllPages<RawPackage>(CATALOG_ENDPOINTS.packages)).map(mapPackage);
}

export async function fetchPackage(packageId: string): Promise<Package> {
  if (USE_MOCK) {
    const found = (await mockPackageData()).mockPackages.find((item) => item.id === packageId);
    if (!found) throw notFoundInMock("Package");
    return found;
  }
  return mapPackage(unwrap(await axiosClient.get<ApiSuccess<RawPackage>>(CATALOG_ENDPOINTS.package(packageId))));
}

export function unitsToProducts(units: CatalogUnit[]): Product[] {
  const byId = new Map<string, Product>();
  for (const unit of units) {
    const product = unit.product;
    if (product && !byId.has(product.id)) {
      byId.set(product.id, {
        id: product.id,
        categoryId: product.categoryId,
        name: product.name,
        description: product.description,
        media: unit.media ?? [],
      });
    } else if (product) {
      const existing = byId.get(product.id);
      if (existing && !existing.media?.length && unit.media?.length) existing.media = unit.media;
    }
  }
  return [...byId.values()];
}

export function unitsToProductDetails(units: CatalogUnit[], productId: string): ProductDetails {
  const ofProduct = units.filter((unit) => unit.product?.id === productId);
  const product = ofProduct[0]?.product;
  if (!product) throw new Error(t("catalog:errors.productUnavailable"));
  const variants = new Map<string, ProductVariant>();
  for (const unit of ofProduct) {
    if (unit.variant && !variants.has(unit.variant.id)) variants.set(unit.variant.id, unit.variant);
  }
  return {
    id: product.id,
    categoryId: product.categoryId,
    name: product.name,
    description: product.description,
    safetyInformation: product.safetyInformation,
    media: ofProduct.find((unit) => unit.media?.length)?.media ?? [],
    variants: [...variants.values()],
  };
}

export function unitsToCategories(units: CatalogUnit[]): Category[] {
  const byId = new Map<string, Category>();
  for (const unit of units) {
    const category = unit.product?.category;
    if (category && !byId.has(category.id)) {
      byId.set(category.id, { ...category, isActive: true });
    }
  }
  return [...byId.values()];
}
