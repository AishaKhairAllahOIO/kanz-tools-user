import type { Money } from "../../../../shared/utils/formatCurrency";
import type { CartLineItem } from "../types/cart.types";

const DAY_MS = 24 * 60 * 60 * 1000;

/** Rental length in whole days (at least one). */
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

/** Estimated rent of one item; the final amount is quoted at checkout. */
export function itemEstimate(item: CartLineItem): Money | undefined {
  return estimateAmount(item)?.toFixed(2);
}

/** Sum of all estimates (+ the technician fee when one is requested), or undefined when any item has no price. */
export function cartEstimate(items: CartLineItem[], technicianFee?: Money | null): Money | undefined {
  let total = technicianFee ? Number(technicianFee) || 0 : 0;
  for (const item of items) {
    const estimate = estimateAmount(item);
    if (estimate === undefined) return undefined;
    total += estimate;
  }
  return total.toFixed(2);
}
