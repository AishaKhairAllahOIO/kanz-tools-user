import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "@shared/hooks/toast.store";
import { cartKeys } from "../api/cart.keys";
import { cartApi } from "../api/cart.api";
import type { Cart } from "../types/cart.types";
import { useTranslation } from "react-i18next";

export function useRemoveCartItem() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (itemId: string) => cartApi.removeItem(itemId),
    onMutate: async (itemId) => {
      await queryClient.cancelQueries({ queryKey: cartKeys.all });
      const snapshot = queryClient.getQueryData<Cart>(cartKeys.detail());
      queryClient.setQueryData<Cart>(cartKeys.detail(), (cart) =>
        cart && {
          ...cart,
          lines: (cart.lines ?? []).map((line) => ({
            ...line,
            items: (line.items ?? []).filter((item) => item.id !== itemId),
          })),
        },
      );
      return { snapshot };
    },
    onError: (_error, _itemId, context) => {
      queryClient.setQueryData(cartKeys.detail(), context?.snapshot);
      toast.error(t("cart:remove.failed"));
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: cartKeys.all }),
  });
}
