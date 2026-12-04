import type { Cart, CartItemUpdate, CartLineInput, CartLineItem, TechnicianRequest } from "../types/cart.types";
import { mockCart } from "./data";
import { mockCatalogUnitApprovalTimes, mockCatalogUnits } from "@features/catalog/products/mock/productDetails.data";
import { mockPackages } from "@features/catalog/packages/mock/data";

const cart: Cart = {
  ...mockCart,
  lines: mockCart.lines?.map((line) => ({
    ...line,
    package: line.package ? { ...line.package } : line.package,
    items: line.items?.map((item) => ({ ...item, unit: item.unit ? { ...item.unit } : undefined })),
  })),
};
const delay = <T>(value: T): Promise<T> =>
  new Promise((resolve) => globalThis.setTimeout(() => resolve(value), 150));

function copyCart(): Cart {
  return {
    ...cart,
    lines: cart.lines?.map((line) => ({
      ...line,
      package: line.package ? { ...line.package } : line.package,
      items: line.items?.map((item) => ({ ...item, unit: item.unit ? { ...item.unit } : undefined })),
    })),
  };
}

function mapItems(items: CartLineInput["items"]): CartLineItem[] {
  return items?.map((item) => ({
    ...item,
    unit: mockCatalogUnits.find((unit) => unit.id === item.unitId),
  })) ?? [];
}

function packageItems(packageId: string | undefined): CartLineItem[] {
  const packageItem = mockPackages.find((item) => item.id === packageId);
  if (!packageItem) throw new Error("Package not found.");
  return packageItem?.items?.flatMap((entry): CartLineItem[] => {
    const candidates = mockCatalogUnits
      .map((unit, index) => ({
        unit,
        index,
        price: unit.rentalPrices?.find((price) => price.periodUnit === "DAY")?.amount
          ?? unit.rentalPrices?.[0]?.amount,
        approvedAt: unit.id ? mockCatalogUnitApprovalTimes[unit.id] : undefined,
      }))
      .filter(({ unit, price }) =>
        unit.id &&
        unit.variant?.id === entry.variantId &&
        unit.approvalStatus === "APPROVED" &&
        unit.operationalStatus === "ACTIVE" &&
        price !== undefined,
      )
      .sort((left, right) =>
        Number(left.price) - Number(right.price) ||
        Date.parse(left.approvedAt ?? "") - Date.parse(right.approvedAt ?? "") ||
        left.index - right.index,
      )
      .slice(0, entry.quantity);
    if (candidates.length < entry.quantity) {
      throw new Error(`Not enough eligible units for package variant ${entry.variantId}.`);
    }

    return candidates.map(({ unit }) => {
      if (!unit.id) throw new Error("Eligible package unit is missing an ID.");
      return {
          id: crypto.randomUUID(),
          unitId: unit.id,
          unit,
        };
    });
  }) ?? [];
}

export const cartApiMock = {
  get: async (): Promise<Cart> => delay(copyCart()),
  addLine: async (payload: CartLineInput): Promise<Cart> => {
    cart.lines = [
      ...(cart.lines ?? []),
      {
        id: crypto.randomUUID(),
        lineType: payload.lineType,
        package: payload.packageId
          ? mockPackages.find((item) => item.id === payload.packageId) ?? null
          : null,
        items: (payload.items ? mapItems(payload.items) : packageItems(payload.packageId)).map((item) => ({
          ...item,
          id: item.id ?? crypto.randomUUID(),
        })),
      },
    ];
    return delay(copyCart());
  },
  updateItem: async ({ itemId, payload }: { itemId: string; payload: CartItemUpdate }): Promise<Cart> => {
    cart.lines = cart.lines?.map((line) => ({
      ...line,
      items: line.items?.map((item) => item.id === itemId ? { ...item, ...payload } : item),
    }));
    return delay(copyCart());
  },
  setTechnician: async (request: TechnicianRequest): Promise<Cart> => {
    cart.technicianRequested = request.requested;
    cart.technicianStartAt = request.requested ? request.start ?? null : null;
    cart.technicianEndAt = request.requested ? request.end ?? null : null;
    cart.technicianFee = "25000.00";
    return delay(copyCart());
  },
  removeItem: async (itemId: string): Promise<void> => {
    cart.lines = cart.lines
      ?.map((line) => ({ ...line, items: line.items?.filter((item) => item.id !== itemId) }))
      .filter((line) => line.items?.length);
    await delay(undefined);
  },
};
