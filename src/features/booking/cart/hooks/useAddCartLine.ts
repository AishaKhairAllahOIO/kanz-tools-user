import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation, useNavigate } from "react-router";
import { AUTH_PATHS } from "@features/auth/routes/auth.paths";
import { useSession } from "@features/auth";
import { toast } from "@shared/hooks/toast.store";
import { cartKeys } from "../api/cart.keys";
import { cartApi } from "../api/cart.api";
import { announceCartAdded } from "./useCartShake";
import type { Cart, CartLineInput } from "../types/cart.types";
import { useTranslation } from "react-i18next";

export function useAddCartLine() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const session = useSession();
  const navigate = useNavigate();
  const location = useLocation();

  const mutation = useMutation({
    mutationFn: (payload: CartLineInput) => cartApi.addLine(payload),
    onMutate: async (payload) => {
      announceCartAdded();
      await queryClient.cancelQueries({ queryKey: cartKeys.all });
      const snapshot = queryClient.getQueryData<Cart>(cartKeys.detail());
      queryClient.setQueryData<Cart>(cartKeys.detail(), (cart) => ({
        ...cart,
        lines: [
          ...(cart?.lines ?? []),
          {
            id: `optimistic-${Date.now()}`,
            lineType: payload.lineType,
            items: (payload.items ?? []).map((item) => ({ unitId: item.unitId })),
          },
        ],
      }));
      return { snapshot };
    },
    onError: (_error, _payload, context) => {
      queryClient.setQueryData(cartKeys.detail(), context?.snapshot);
      toast.error(t("cart:add.failed"));
    },
    onSuccess: () => toast.success(t("cart:add.success")),
    onSettled: () => queryClient.invalidateQueries({ queryKey: cartKeys.all }),
  });

  const requireLogin = () => {
    const redirect = `${location.pathname}${location.search}`;
    navigate(`${AUTH_PATHS.login}?redirect=${encodeURIComponent(redirect)}`);
  };

  return {
    ...mutation,
    mutate: (payload: CartLineInput) => {
      if (!session) return requireLogin();
      mutation.mutate(payload);
    },
    mutateAsync: async (payload: CartLineInput) => {
      if (!session) {
        requireLogin();
        return undefined as never;
      }
      return mutation.mutateAsync(payload);
    },
  };
}
