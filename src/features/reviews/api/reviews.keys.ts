export const reviewsKeys = {
  all: ["reviews"] as const,
  unit: (unitId: string) => ["reviews", "unit", unitId] as const,
  unitSummary: (unitId: string) => ["reviews", "unit-summary", unitId] as const,
  mine: ["reviews", "mine"] as const,
};
