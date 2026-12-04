export const categoriesKeys = {
  all: ["categories"] as const,
  list: () => [...categoriesKeys.all, "list"] as const,
  detail: (categoryId: string) =>
    [...categoriesKeys.all, "detail", categoryId] as const,
} as const;
