import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation, useNavigate } from "react-router";
import { AUTH_PATHS } from "../../../auth/.routes/auth.paths";
import { useSession } from "../../../core/session/useSession";
import { toast } from "../../../../shared/toast/toast.store";
import { cartKeys } from "../api/cart.keys";
import { cartApi } from "../api/cart.api";
import type { Cart, CartLineInput } from "../types/cart.types";

/** Guests browse freely; the first add-to-cart sends them to login. */
export function useAddCartLine() {
  const queryClient = useQueryClient();
  const session = useSession();
  const navigate = useNavigate();
  const location = useLocation();

  const mutation = useMutation({
    mutationFn: (payload: CartLineInput) => cartApi.addLine(payload),
    // Optimistic: show the new line (and badge count) immediately, roll back on failure.
    onMutate: async (payload) => {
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
      toast.error("تعذرت الإضافة إلى السلة، تم التراجع. حاول مرة أخرى.");
    },
    onSuccess: () => toast.success("أُضيف إلى السلة"),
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
