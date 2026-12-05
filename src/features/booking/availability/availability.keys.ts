export const availabilityKeys = {
  units: (start: string | undefined, end: string | undefined, ids: string) => ["availability", "units", start, end, ids] as const,
  cart: (signature: string) => ["availability", "cart", signature] as const,
};
