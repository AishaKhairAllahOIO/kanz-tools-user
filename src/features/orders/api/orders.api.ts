import { axiosClient, unwrap } from "../../../shared/api/axiosClient";
import type { ApiSuccess } from "../../../shared/api/api.types";
import type { OrderDetail, OrderPage, OrderStatus } from "../types/order.types";

/** Customer orders (CLIENT role): list is cursor-paginated, detail includes lines, history and payment. */
export const ordersApi = {
  list: async (params: { cursor?: string; status?: OrderStatus; limit?: number } = {}): Promise<OrderPage> => {
    const page = unwrap(await axiosClient.get<ApiSuccess<OrderPage>>("/orders", { params: { limit: 12, ...params } }));
    return { items: page.items ?? [], nextCursor: page.nextCursor ?? null };
  },
  detail: async (orderId: string): Promise<OrderDetail> =>
    unwrap(await axiosClient.get<ApiSuccess<OrderDetail>>(`/orders/${orderId}`)),
};
