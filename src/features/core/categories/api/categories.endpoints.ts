export const CATEGORIES_ENDPOINTS = {
  LIST: "/categories",
  DETAILS: (categoryId: string) =>
    `/categories/${categoryId}`,
} as const;