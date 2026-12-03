import { getCartPeriod } from "../lib/cartPeriod.store";
import { axiosClient, unwrap } from "../../../../shared/api/axiosClient";
import type { ApiSuccess } from "../../../../shared/api/api.types";
import { fetchCatalogUnits, fetchPackage } from "../../../core/api/catalog.real";
import { CART_ENDPOINTS } from "./cart.endpoints";
import type { Cart, CartLineInput, CartItemUpdate, TechnicianRequest } from "../types/cart.types";

interface RawCartItem {
  id: string;
  unit: {
    id: string;
    variantId: string;
    title: string | null;
    conditionGrade: string | null;
    dailyRentalPrice: string | null;
  };
  rentalStart: string | null;
  rentalEnd: string | null;
  deliveryAddressId: string | null;
  lineId: string;
  package: { id: string; name: string; packageType: "CURATED" | "CUSTOM" } | null;
}

interface RawCart {
  id: string;
  technician: { requested: boolean; start: string | null; end: string | null; fee?: string | null };
  lines: Array<{
    id: string;
    package: { id: string; name: string; packageType: "CURATED" | "CUSTOM" } | null;
  }>;
  items: RawCartItem[];
}

function mapCart(raw: RawCart): Cart {
  return {
    id: raw.id,
    technicianRequested: raw.technician.requested,
    technicianStartAt: raw.technician.start,
    technicianEndAt: raw.technician.end,
    technicianFee: raw.technician.fee ?? null,
    lines: raw.lines.map((line) => ({
      id: line.id,
      lineType: line.package?.packageType === "CURATED" ? "CURATED" : "CUSTOM",
      package: line.package ? { id: line.package.id, name: line.package.name } : null,
      items: raw.items
        .filter((item) => item.lineId === line.id)
        .map((item) => ({
          id: item.id,
          unitId: item.unit.id,
          startAt: item.rentalStart ?? undefined,
          endAt: item.rentalEnd ?? undefined,
          addressId: item.deliveryAddressId ?? undefined,
          unit: {
            id: item.unit.id,
            title: item.unit.title ?? undefined,
            variant: {
              id: item.unit.variantId,
              productId: "",
              name: item.unit.title ?? "",
            },
            rentalPrices: item.unit.dailyRentalPrice
              ? [{ periodUnit: "DAY" as const, amount: item.unit.dailyRentalPrice }]
              : [],
          },
        })),
    })),
  };
}

// Items of one cart line share a rental period, so concurrent PATCHes would race.
let updateQueue: Promise<unknown> = Promise.resolve();

async function getCart(): Promise<Cart> {
  return mapCart(unwrap(await axiosClient.get<ApiSuccess<RawCart>>(CART_ENDPOINTS.CURRENT)));
}

export const cartApiReal = {
  get: getCart,

  addLine: async (payload: CartLineInput): Promise<Cart> => {
    const shared = getCartPeriod();
    const period = {
      rentalStart: payload.rentalStart ?? shared.start,
      rentalEnd: payload.rentalEnd ?? shared.end,
    };

    if (payload.lineType === "CURATED") {
      if (!payload.packageId) throw new Error("الباقة غير محددة.");
      const [pkg, units] = await Promise.all([
        fetchPackage(payload.packageId),
        fetchCatalogUnits(),
      ]);
      const used = new Set<string>();
      const selections: Array<{ packageItemId: string; unitId: string }> = [];
      for (const item of pkg.items ?? []) {
        for (let n = 0; n < item.quantity; n += 1) {
          const unit = units.find(
            (candidate) =>
              candidate.variant?.id === item.variantId &&
              candidate.id &&
              !used.has(candidate.id),
          );
          if (!unit?.id || !item.id) {
            throw new Error("لا تتوفر حاليًا وحدات كافية لكل أدوات هذه الباقة.");
          }
          used.add(unit.id);
          selections.push({ packageItemId: item.id, unitId: unit.id });
        }
      }
      await axiosClient.post(CART_ENDPOINTS.PACKAGES, {
        packageId: payload.packageId,
        ...period,
        units: selections,
      });
      return getCart();
    }

    for (const item of payload.items ?? []) {
      await axiosClient.post(CART_ENDPOINTS.ITEMS, { unitId: item.unitId, ...period });
    }
    return getCart();
  },

  updateItem: ({
    itemId,
    payload,
  }: {
    itemId: string;
    payload: CartItemUpdate;
  }): Promise<Cart> => {
    const run = async () => {
      await axiosClient.patch(CART_ENDPOINTS.ITEM(itemId), {
        ...(payload.startAt ? { rentalStart: payload.startAt } : {}),
        ...(payload.endAt ? { rentalEnd: payload.endAt } : {}),
        ...(payload.addressId ? { deliveryAddressId: payload.addressId } : {}),
      });
      return getCart();
    };
    const next = updateQueue.then(run, run);
    updateQueue = next.catch(() => undefined);
    return next;
  },

  setTechnician: async (request: TechnicianRequest): Promise<Cart> => {
    await axiosClient.patch(CART_ENDPOINTS.UPDATE, {
      technicianRequested: request.requested,
      ...(request.requested ? { technicianStart: request.start, technicianEnd: request.end } : {}),
    });
    return getCart();
  },

  removeItem: async (itemId: string): Promise<void> => {
    await axiosClient.delete(CART_ENDPOINTS.ITEM(itemId));
  },
};
import { USE_MOCK } from "../../../../shared/config/env";
import { cartApiMock } from "../mock/api.mock";

export const cartApi = USE_MOCK ? cartApiMock : cartApiReal;
