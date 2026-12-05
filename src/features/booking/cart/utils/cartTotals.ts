import type { Money } from "@shared/utils/formatCurrency";
import type { CartLineItem } from "../types/cart.types";

const DAY_MS = 24 * 60 * 60 * 1000;

export function rentalDays(item: CartLineItem): number {
  if (!item.startAt || !item.endAt) return 1;
  const span = Date.parse(item.endAt) - Date.parse(item.startAt);
  return Number.isFinite(span) && span > 0 ? Math.ceil(span / DAY_MS) : 1;
}

export function itemDailyPrice(item: CartLineItem): Money | undefined {
  return item.unit?.rentalPrices?.find((price) => price.periodUnit === "DAY")?.amount;
}

function estimateAmount(item: CartLineItem): number | undefined {
  const daily = itemDailyPrice(item);
  return daily === undefined ? undefined : Number(daily) * rentalDays(item);
}

export function itemEstimate(item: CartLineItem): Money | undefined {
  return estimateAmount(item)?.toFixed(2);
}

export function cartEstimate(items: CartLineItem[], technicianFee?: Money | null): Money | undefined {
  let total = technicianFee ? Number(technicianFee) || 0 : 0;
  for (const item of items) {
    const estimate = estimateAmount(item);
    if (estimate === undefined) return undefined;
    total += estimate;
  }
  return total.toFixed(2);
}

/** Ids of cart items whose unit already appears earlier in the cart (the same unit cannot be rented twice at once). */
export function duplicateItemIds(items: CartLineItem[]): Set<string> {
  const seen = new Set<string>();
  const duplicates = new Set<string>();
  for (const item of items) {
    if (seen.has(item.unitId)) {
      if (item.id) duplicates.add(item.id);
    } else {
      seen.add(item.unitId);
    }
  }
  return duplicates;
}

/** Rough total of a group of items (undefined when any price is unknown). */
export function itemsEstimate(items: CartLineItem[]): Money | undefined {
  return cartEstimate(items, null);
}
