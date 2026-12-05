import { selectApi } from "@app/config/selectApi";
import { axiosClient, unwrap } from "@shared/api/AxiosClient";
import type { ApiSuccess } from "@shared/api/api.types";
import { ORDERS_ENDPOINTS } from "./orders.endpoints";
import type { OrderDetail, OrderPage, OrderStatus } from "../types/order.types";

const ordersApiReal = {
  list: async (params: { cursor?: string; status?: OrderStatus; limit?: number } = {}): Promise<OrderPage> => {
    const page = unwrap(await axiosClient.get<ApiSuccess<OrderPage>>(ORDERS_ENDPOINTS.list, { params: { limit: 12, ...params } }));
    return { items: page.items ?? [], nextCursor: page.nextCursor ?? null };
  },
  detail: async (orderId: string): Promise<OrderDetail> =>
    unwrap(await axiosClient.get<ApiSuccess<OrderDetail>>(ORDERS_ENDPOINTS.detail(orderId))),
};

export const ordersApi = selectApi(ordersApiReal, () => import("@mock/api").then((m) => m.ordersMock));
