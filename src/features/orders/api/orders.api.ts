import {
  axiosClient,
  unwrap,
} from "../../../shared/api/axiosClient";
import type {
  ApiSuccess,
  ApiListSuccess,
  CursorPaginated,
} from "../../../shared/api/api.types";
import { unwrapList } from "../../../shared/api/axiosClient";
import { ORDERS_ENDPOINTS } from "./orders.endpoints";
import type {
  Order,
  OrdersParams,
} from "../types/order.types";

export const ordersApiReal = {
  getAll: async (
    params: OrdersParams = {},
  ): Promise<CursorPaginated<Order>> => {
    const response = await axiosClient.get<ApiListSuccess<Order, CursorPaginated<Order>["meta"]>>(
      ORDERS_ENDPOINTS.LIST,
      { params },
    );
    return unwrapList(response);
  },

  getById: async (orderId: string): Promise<Order> =>
    unwrap(
      await axiosClient.get<ApiSuccess<Order>>(
        ORDERS_ENDPOINTS.DETAIL(orderId),
      ),
    ),
};
import { USE_MOCK } from "../../../shared/config/env";
import { ordersApiMock } from "../mock/api.mock";

export const ordersApi = USE_MOCK ? ordersApiMock : ordersApiReal;
