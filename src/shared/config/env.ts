export const USE_MOCK =
  (import.meta.env.VITE_USE_MOCK as string | undefined)?.toLowerCase() === "true";
