import type { OrderDetail, OrderPage, OrderStatus } from "@features/orders/types/order.types";
import type { NotificationsPage } from "@features/notifications/types/notifications.types";
import type { CreatePublicationInput, OwnUnit, OwnerEarnings, PublicationRequest } from "@features/provider/types/provider.types";
import type { CreateReviewInput, MyReviewsPage, UnitReview, UnitReviewsPage } from "@features/reviews/types/review.types";
import type { CustomPackage, CustomPackageInput, CustomPackageItem } from "@features/catalog/packages/custom/types";
import { ApiError } from "@shared/api/ApiError";
import { customPackages, earnings, myReviews, notifications, orders, orderSummaries, ownUnits, publicationRequests, reviewsOfUnit } from "./db";

/** Mock-mode implementations of the API modules that have no per-feature mock folder (same shapes as the backend). */
const delay = <T>(value: T, ms = 120): Promise<T> => new Promise((resolve) => globalThis.setTimeout(() => resolve(value), ms));
const notFound = (what: string) => new ApiError({ kind: "http", status: 404, code: "NOT_FOUND", message: `${what} not found` });
let counter = 0;
const nextId = (prefix: string) => `${prefix}${Date.now().toString(16)}${(counter += 1).toString(16).padStart(4, "0")}`;

export const ordersMock = {
  list: async (params: { cursor?: string; status?: OrderStatus; limit?: number } = {}): Promise<OrderPage> =>
    delay({ items: orderSummaries().filter((item) => !params.status || item.status === params.status), nextCursor: null }),
  detail: async (orderId: string): Promise<OrderDetail> => {
    const found = orders.find((item) => item.id === orderId);
    if (!found) throw notFound("Order");
    return delay(structuredClone(found));
  },
};

export const notificationsMock = {
  list: async (): Promise<NotificationsPage> =>
    delay({ items: notifications.map((item) => ({ ...item })), nextCursor: null, unreadCount: notifications.filter((item) => !item.isRead).length }),
  unreadCount: async (): Promise<number> => notifications.filter((item) => !item.isRead).length,
  markRead: async (id: string): Promise<void> => {
    const found = notifications.find((item) => item.id === id);
    if (found) found.isRead = true;
  },
  markAllRead: async (): Promise<void> => {
    notifications.forEach((item) => { item.isRead = true; });
  },
};

export const providerMock = {
  listRequests: async (): Promise<PublicationRequest[]> => delay(publicationRequests.map((item) => ({ ...item }))),
  createRequest: async (input: CreatePublicationInput): Promise<PublicationRequest> => {
    const created: PublicationRequest = {
      id: nextId("p"), title: input.title, description: input.description ?? null, conditionGrade: input.conditionGrade ?? null,
      rentalPrice: input.rentalPrice.toFixed(2), status: "PENDING", rejectionReason: null, unitId: null,
      createdAt: new Date().toISOString(), mediaIds: input.mediaIds,
    };
    publicationRequests.unshift(created);
    return delay(created);
  },
  listMyUnits: async (): Promise<OwnUnit[]> => delay(ownUnits.map((item) => ({ ...item }))),
  getEarnings: async (): Promise<OwnerEarnings> => delay(structuredClone(earnings)),
  updateUnit: async (unitId: string, input: { title?: string; description?: string; conditionGrade?: OwnUnit["conditionGrade"] }): Promise<OwnUnit> => {
    const found = ownUnits.find((item) => item.id === unitId);
    if (!found) throw notFound("Unit");
    Object.assign(found, input, { approvalStatus: "PENDING_REVIEW" });
    return delay({ ...found });
  },
  retireUnit: async (unitId: string): Promise<{ retired: boolean }> => {
    const found = ownUnits.find((item) => item.id === unitId);
    if (!found) throw notFound("Unit");
    found.operationalStatus = "RETIRED";
    return delay({ retired: true });
  },
  requestPriceChange: async (): Promise<unknown> => delay({ status: "PENDING" }),
};

export const reviewsMock = {
  forUnit: async (unitId: string): Promise<UnitReviewsPage> => {
    const items = reviewsOfUnit(unitId);
    const average = items.length ? (items.reduce((sum, item) => sum + item.rating, 0) / items.length).toFixed(1) : null;
    return delay({ averageRating: average, reviewCount: items.length, items, nextCursor: null });
  },
  mine: async (): Promise<MyReviewsPage> => delay({ items: [...myReviews], nextCursor: null }),
  create: async ({ orderId, orderItemId, unitId, rating, comment }: CreateReviewInput): Promise<UnitReview> => {
    const created: UnitReview = { id: nextId("r"), orderId, orderItemId, unitId, rating, comment: comment ?? null, createdAt: new Date().toISOString() };
    myReviews.unshift(created);
    return delay(created);
  },
};

export const customPackagesMock = {
  list: async (): Promise<CustomPackage[]> => delay(customPackages.filter((item) => item.isActive).map((item) => structuredClone(item))),
  get: async (packageId: string): Promise<CustomPackage> => {
    const found = customPackages.find((item) => item.id === packageId);
    if (!found) throw notFound("Package");
    return delay(structuredClone(found));
  },
  create: async (input: CustomPackageInput): Promise<CustomPackage> => {
    const created: CustomPackage = {
      id: nextId("cp"), name: input.name, description: input.description ?? null, isActive: true,
      items: input.items.map((item): CustomPackageItem => ({ id: nextId("ci"), ...item })),
    };
    customPackages.unshift(created);
    return delay(structuredClone(created));
  },
  save: async (packageId: string, input: CustomPackageInput): Promise<CustomPackage> => {
    const found = customPackages.find((item) => item.id === packageId);
    if (!found) throw notFound("Package");
    found.name = input.name;
    found.description = input.description ?? null;
    found.items = input.items.map((item) => ({ id: found.items.find((old) => old.variantId === item.variantId)?.id ?? nextId("ci"), ...item }));
    return delay(structuredClone(found));
  },
  remove: async (packageId: string): Promise<void> => {
    const found = customPackages.find((item) => item.id === packageId);
    if (found) found.isActive = false;
  },
};
