import { placeholderPeriod, useCartPeriodStore } from "../utils/cartPeriod.store";
import { toApiError } from "@shared/api/ErrorClient";
import { axiosClient, unwrap } from "@shared/api/AxiosClient";
import type { ApiSuccess } from "@shared/api/api.types";
import { fetchCatalogUnits, fetchPackage } from "@features/catalog/api/catalog.api";
import { customPackagesApi } from "@features/catalog/packages/custom/api/customPackages.api";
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

let updateQueue: Promise<unknown> = Promise.resolve();

async function getCart(): Promise<Cart> {
  return mapCart(unwrap(await axiosClient.get<ApiSuccess<RawCart>>(CART_ENDPOINTS.CURRENT)));
}

export const cartApiReal = {
  get: getCart,

  addLine: async (payload: CartLineInput): Promise<Cart> => {
    const current = await getCart();
    const inCart = new Set((current.lines ?? []).flatMap((line) => (line.items ?? []).map((item) => item.unitId)));
    // Adding never uses a real period: the client sets it in the cart/checkout, where availability is checked.
    useCartPeriodStore.setState({ chosen: false });
    const periodAt = (yearShift: number) => {
      const fallback = placeholderPeriod(inCart.size, yearShift);
      return {
        rentalStart: payload.rentalStart ?? fallback.start,
        rentalEnd: payload.rentalEnd ?? fallback.end,
      };
    };
    /** Placeholder windows that hit an existing booking slide a year ahead (a few tries); a real period never retries. */
    const send = async (post: (period: { rentalStart: string; rentalEnd: string }) => Promise<unknown>) => {
      const tries = payload.rentalStart ? 1 : 5;
      for (let n = 0; n < tries; n += 1) {
        try {
          await post(periodAt(n));
          return;
        } catch (error) {
          if (n === tries - 1 || toApiError(error).code !== "UNIT_NOT_AVAILABLE") throw error;
        }
      }
    };

    if (payload.lineType === "CURATED") {
      if (!payload.packageId) throw new Error(t("cart:errors.packageMissing"));
      const [pkg, units] = await Promise.all([
        payload.customPackage ? customPackagesApi.get(payload.packageId) : fetchPackage(payload.packageId),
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
            throw new Error(t("cart:errors.packageStock"));
          }
          used.add(unit.id);
          selections.push({ packageItemId: item.id, unitId: unit.id });
        }
      }
      await send((period) => axiosClient.post(CART_ENDPOINTS.PACKAGES, {
        packageId: payload.packageId,
        ...period,
        units: selections,
      }));
      return getCart();
    }

    for (const item of payload.items ?? []) {
      if (inCart.has(item.unitId)) continue; // already in the cart: adding again is a no-op, not an error
      await send((period) => axiosClient.post(CART_ENDPOINTS.ITEMS, { unitId: item.unitId, ...period }));
      inCart.add(item.unitId);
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
import { selectApi } from "@shared/api/selectApi";
import { t } from "@shared/i18n";

export const cartApi = selectApi(cartApiReal, () => import("../mock/api.mock").then((m) => m.cartApiMock));
