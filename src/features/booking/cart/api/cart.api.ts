import { axiosClient, unwrap } from "../../../../shared/api/axiosClient";
import type { ApiSuccess } from "../../../../shared/api/api.types";
import { CART_ENDPOINTS } from "./cart.endpoints";
import type { Cart, CartLineInput, CartItemUpdate } from "../types/cart.types";

export const cartApiReal = {
  get: async (): Promise<Cart> =>
    unwrap(await axiosClient.get<ApiSuccess<Cart>>(CART_ENDPOINTS.CURRENT)),

  addLine: async (payload: CartLineInput): Promise<Cart> => {
    if (payload.lineType === "CURATED") {
      if (!payload.packageId) throw new Error("A package ID is required.");
      return unwrap(
        await axiosClient.post<ApiSuccess<Cart>>(
          CART_ENDPOINTS.PACKAGES,
          { packageId: payload.packageId },
        ),
      );
    }

    if (!payload.items?.length) throw new Error("At least one selected unit is required.");
    let cart: Cart | undefined;
    for (const item of payload.items) {
      cart = unwrap(
        await axiosClient.post<ApiSuccess<Cart>>(CART_ENDPOINTS.ITEMS, {
          unitId: item.unitId,
        }),
      );
    }
    if (!cart) throw new Error("The selected units could not be added to the cart.");
    return cart;
  },

  updateItem: async ({
    itemId,
    payload,
  }: {
    itemId: string;
    payload: CartItemUpdate;
  }): Promise<Cart> =>
    unwrap(
      await axiosClient.patch<ApiSuccess<Cart>>(
        CART_ENDPOINTS.ITEM(itemId),
        payload,
      ),
    ),

  removeItem: async (itemId: string): Promise<void> => {
    await axiosClient.delete(CART_ENDPOINTS.ITEM(itemId));
  },
};
import { USE_MOCK } from "../../../../shared/config/env";
import { cartApiMock } from "../mock/api.mock";

export const cartApi = USE_MOCK ? cartApiMock : cartApiReal;
