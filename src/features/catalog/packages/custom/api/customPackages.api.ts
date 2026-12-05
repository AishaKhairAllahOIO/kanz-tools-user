import { selectApi } from "@app/config/selectApi";
import { axiosClient, unwrap } from "@shared/api/AxiosClient";
import type { ApiSuccess } from "@shared/api/api.types";
import { CUSTOM_PACKAGES_ENDPOINT } from "./customPackages.endpoints";
import type { CustomPackage, CustomPackageInput, CustomPackageItem } from "../types";

interface CursorPage<T> {
  items: T[];
  nextCursor: string | null;
}

interface RawCustomPackage {
  id: string;
  name: string;
  description?: string | null;
  isActive?: boolean;
  items?: CustomPackageItem[];
}

const BASE = CUSTOM_PACKAGES_ENDPOINT;

function map(raw: RawCustomPackage): CustomPackage {
  return {
    id: raw.id,
    name: raw.name,
    description: raw.description ?? null,
    isActive: raw.isActive !== false,
    items: raw.items ?? [],
  };
}

const customPackagesApiReal = {
  async list(): Promise<CustomPackage[]> {
    const all: CustomPackage[] = [];
    let cursor: string | null = null;
    for (let page = 0; page < 5; page += 1) {
      const data: CursorPage<RawCustomPackage> = unwrap(
        await axiosClient.get<ApiSuccess<CursorPage<RawCustomPackage>>>(BASE, { params: { pageSize: 100, ...(cursor ? { cursor } : {}) } }),
      );
      all.push(...data.items.map(map));
      cursor = data.nextCursor;
      if (!cursor) break;
    }
    return all.filter((item) => item.isActive);
  },

  async get(packageId: string): Promise<CustomPackage> {
    return map(unwrap(await axiosClient.get<ApiSuccess<RawCustomPackage>>(`${BASE}/${packageId}`)));
  },

  async create(input: CustomPackageInput): Promise<CustomPackage> {
    return map(unwrap(await axiosClient.post<ApiSuccess<RawCustomPackage>>(BASE, {
      name: input.name,
      ...(input.description ? { description: input.description } : {}),
      items: input.items,
    })));
  },

  /** Updates the details, then brings the items in line with `input.items` (add / change quantity / remove). */
  async save(packageId: string, input: CustomPackageInput, current: CustomPackageItem[]): Promise<CustomPackage> {
    await axiosClient.patch(`${BASE}/${packageId}`, { name: input.name, description: input.description ?? "" });
    const wanted = new Map(input.items.map((item) => [item.variantId, item.quantity]));
    for (const item of current) {
      if (!wanted.has(item.variantId)) await axiosClient.delete(`${BASE}/${packageId}/items/${item.id}`);
      else if (wanted.get(item.variantId) !== item.quantity) {
        await axiosClient.patch(`${BASE}/${packageId}/items/${item.id}`, { quantity: wanted.get(item.variantId) });
      }
    }
    const have = new Set(current.map((item) => item.variantId));
    for (const item of input.items) {
      if (!have.has(item.variantId)) await axiosClient.post(`${BASE}/${packageId}/items`, item);
    }
    return customPackagesApiReal.get(packageId);
  },

  /** The backend has no delete: a package is hidden by deactivating it. */
  async remove(packageId: string): Promise<void> {
    await axiosClient.patch(`${BASE}/${packageId}`, { isActive: false });
  },
};

export const customPackagesApi = selectApi(customPackagesApiReal, () => import("@mock/api").then((m) => m.customPackagesMock));
