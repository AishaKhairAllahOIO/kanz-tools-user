export const profileKeys = {
  all: ["profile"] as const,
  me: () => [...profileKeys.all, "me"] as const,
  addresses: {
    all: ["profile", "addresses"] as const,
    list: () => [...profileKeys.addresses.all, "list"] as const,
    detail: (addressId: string) =>
      [...profileKeys.addresses.all, "detail", addressId] as const,
  },
} as const;
