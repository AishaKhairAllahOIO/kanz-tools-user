import type { CursorPaginated } from "../../../shared/api/api.types";
import type { Order, OrdersParams } from "../types/order.types";
import { mockOrders } from "./data";

const delay = <T>(value: T): Promise<T> =>
  new Promise((resolve) => globalThis.setTimeout(() => resolve(value), 150));

function copyOrder(order: Order): Order {
  return {
    ...order,
    lines: order.lines?.map((line) => ({
      ...line,
      deliveryAddressSnapshot: line.deliveryAddressSnapshot
        ? { ...line.deliveryAddressSnapshot }
        : null,
      items: line.items.map((item) => ({
        ...item,
        settlement: item.settlement ? { ...item.settlement } : null,
      })),
    })),
    history: order.history?.map((entry) => ({ ...entry })),
    payment: order.payment ? { ...order.payment } : null,
  };
}

export const ordersApiMock = {
  getAll: async (params: OrdersParams = {}): Promise<CursorPaginated<Order>> => {
    const filtered = params.status
      ? mockOrders.filter((order) => order.status === params.status)
      : mockOrders;
    return delay({
      items: filtered.map((order) => ({
        id: order.id,
        orderNumber: order.orderNumber,
        status: order.status,
        rentalTotal: order.rentalTotal,
        insuranceTotal: order.insuranceTotal,
        deliveryZoneId: order.deliveryZoneId,
        deliveryFee: order.deliveryFee,
        technicianRequested: order.technicianRequested,
        technicianFee: order.technicianFee,
        totalAmount: order.totalAmount,
        currency: order.currency,
        createdAt: order.createdAt,
        confirmedAt: order.confirmedAt,
        completedAt: order.completedAt,
      })),
      meta: { nextCursor: null, hasMore: false },
    });
  },
  getById: async (orderId: string): Promise<Order> => {
    const order = mockOrders.find((item) => item.id === orderId);
    if (!order) throw new Error("Order not found");
    return delay(copyOrder(order));
  },
};
