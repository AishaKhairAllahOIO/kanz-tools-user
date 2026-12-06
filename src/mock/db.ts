import type { OrderDetail, OrderLine, OrderStatus, OrderSummary } from "@features/orders/types/order.types";
import type { AppNotification } from "@features/notifications/types/notifications.types";
import type { OwnUnit, OwnerEarnings, PublicationRequest } from "@features/provider/types/provider.types";
import type { UnitReview } from "@features/reviews/types/review.types";
import type { CustomPackage } from "@features/catalog/packages/custom/types";
import { SEED_UNITS, SEED_VARIANTS } from "./seed/catalog.seed";
import { mockMediaId } from "@mock/photos";

/**
 * In-memory "database" for mock mode (everything the catalogue seed does not cover). It starts from the same demo
 * story as the backend seeds (orders in a few statuses, notifications, a provider with tools in different stages,
 * reviews, saved custom packages) and lives only until the page reloads.
 */
const USER_ID = "11111111-1111-4111-8111-111111111111";
const unitOf = (variantId: string) => SEED_UNITS.find((unit) => unit.variantId === variantId)!;
const insuranceOf = (variantId: string) => SEED_VARIANTS.find((variant) => variant.id === variantId)!.insurance;

const address = {
  id: "33333333-3333-4333-8333-333333333333",
  label: "المنزل",
  recipientName: "ليان الخطيب",
  recipientPhone: "+963912345678",
  city: "دمشق",
  area: "المزة",
  street: "شارع الجلاء",
  building: null,
  floor: null,
  apartment: null,
  additionalDirections: null,
};

function line(id: string, name: string, packageId: string | null, start: string, end: string, variantIds: string[], itemStatus: OrderLine["items"][number]["status"]): OrderLine {
  return {
    id,
    packageId,
    lineName: name,
    packageType: packageId ? "CURATED" : "CUSTOM",
    rentalStart: start,
    rentalEnd: end,
    deliveryAddressSnapshot: address,
    items: variantIds.map((variantId, index) => {
      const unit = unitOf(variantId);
      return {
        id: `${id.slice(0, -2)}${(index + 10).toString(16)}`,
        unitId: unit.id,
        variantId,
        status: itemStatus,
        rentalStart: start,
        rentalEnd: end,
        rentalPrice: unit.price,
        insuranceAmount: insuranceOf(variantId),
        insuranceStatus: itemStatus === "RETURNED" ? "REFUNDED" : "COLLECTED",
        returnTaskStatus: null,
        returnInspectionRecorded: itemStatus === "RETURNED",
        settlement: itemStatus === "RETURNED" ? { decision: "GOOD", amount: insuranceOf(variantId), refundMethod: "CASH", settledAt: "2026-11-16T10:00:00.000Z" } : null,
      };
    }),
  };
}

function order(
  id: string, number: string, status: OrderStatus, lines: OrderLine[], createdAt: string,
  options: { delivery: string; technician?: string; method: "CASH" | "ONLINE_MOCK"; paid: boolean; history: Array<[OrderStatus | null, OrderStatus, string]> },
): OrderDetail {
  const items = lines.flatMap((entry) => entry.items);
  const rental = items.reduce((sum, item) => sum + Number(item.rentalPrice) * 3, 0);
  const insurance = items.reduce((sum, item) => sum + Number(item.insuranceAmount), 0);
  const technician = Number(options.technician ?? 0);
  const total = rental + insurance + Number(options.delivery) + technician;
  const money = (value: number) => value.toFixed(2);
  return {
    id,
    orderNumber: number,
    status,
    rentalTotal: money(rental),
    insuranceTotal: money(insurance),
    deliveryZoneId: "2e000000-0000-4000-8000-000000000001",
    deliveryFee: options.delivery,
    technicianRequested: technician > 0,
    technicianFee: money(technician),
    totalAmount: money(total),
    currency: "SYP",
    createdAt,
    confirmedAt: createdAt,
    completedAt: status === "CLOSED" ? "2026-11-17T09:00:00.000Z" : null,
    lines,
    history: options.history.map(([from, to, at], index) => ({ id: `${id.slice(0, -2)}h${index}`, fromStatus: from, toStatus: to, createdAt: at })),
    payment: { id: `d0000000-0000-4000-8000-00000000000${id.slice(-1)}`, status: options.paid ? "PAID" : "PENDING", paymentMethod: options.method, amount: money(total), currency: "SYP", paidAt: options.paid ? createdAt : null },
  };
}

export const orders: OrderDetail[] = [
  order("a0000000-0000-4000-8000-000000000001", "ORD-266237", "PENDING",
    [line("a1000000-0000-4000-8000-000000000001", "باقة تجديد المنزل", "b0000000-0000-4000-8000-000000000001", "2026-12-12T09:00:00.000Z", "2026-12-15T09:00:00.000Z",
      ["e0000000-0000-4000-8000-000000000001", "e0000000-0000-4000-8000-000000000004", "e0000000-0000-4000-8000-000000000006"], "PENDING")],
    "2026-12-05T10:30:00.000Z", { delivery: "10000.00", technician: "25000.00", method: "CASH", paid: false, history: [[null, "PENDING", "2026-12-05T10:30:00.000Z"]] }),
  order("a0000000-0000-4000-8000-000000000002", "ORD-F515A6", "IN_RENTAL",
    [line("a1000000-0000-4000-8000-000000000002", "باقة الحديقة", "b0000000-0000-4000-8000-000000000002", "2026-11-28T09:00:00.000Z", "2026-12-01T09:00:00.000Z",
      ["e0000000-0000-4000-8000-000000000007", "e0000000-0000-4000-8000-000000000008"], "RENTED")],
    "2026-11-27T14:10:00.000Z", { delivery: "20000.00", method: "ONLINE_MOCK", paid: true, history: [[null, "PENDING", "2026-11-27T14:10:00.000Z"], ["PENDING", "ASSIGNED", "2026-11-27T16:00:00.000Z"], ["ASSIGNED", "SENT", "2026-11-28T08:00:00.000Z"], ["SENT", "RECEIVED", "2026-11-28T09:30:00.000Z"], ["RECEIVED", "IN_RENTAL", "2026-11-28T09:45:00.000Z"]] }),
  order("a0000000-0000-4000-8000-000000000003", "ORD-9B31C4", "CLOSED",
    [line("a1000000-0000-4000-8000-000000000003", "أدوات مختارة", null, "2026-11-10T09:00:00.000Z", "2026-11-13T09:00:00.000Z",
      ["e0000000-0000-4000-8000-00000000000d", "e0000000-0000-4000-8000-00000000000f"], "RETURNED")],
    "2026-11-09T11:30:00.000Z", { delivery: "10000.00", method: "CASH", paid: true, history: [[null, "PENDING", "2026-11-09T11:30:00.000Z"], ["PENDING", "IN_RENTAL", "2026-11-10T09:30:00.000Z"], ["IN_RENTAL", "RETURNED", "2026-11-13T10:00:00.000Z"], ["RETURNED", "CLOSED", "2026-11-17T09:00:00.000Z"]] }),
];

export const orderSummaries = (): OrderSummary[] =>
  orders.map((detail): OrderSummary => {
    const summary: Record<string, unknown> = { ...detail };
    delete summary.lines;
    delete summary.history;
    delete summary.payment;
    return summary as unknown as OrderSummary;
  });

export const notifications: AppNotification[] = [
  { id: "n0000000-0000-4000-8000-000000000001", title: "تم استلام طلبك", body: "استلمنا طلبك ORD-266237 ونجهّز الأدوات للتوصيل.", notificationType: "ORDER", referenceType: "ORDER", referenceId: orders[0].id, isRead: false, createdAt: "2026-12-05T10:31:00.000Z" },
  { id: "n0000000-0000-4000-8000-000000000002", title: "أداتك قيد الإيجار", body: "تم تسليم باقة الحديقة، نتمنى لك تجربة موفقة.", notificationType: "ORDER", referenceType: "ORDER", referenceId: orders[1].id, isRead: false, createdAt: "2026-11-28T09:46:00.000Z" },
  { id: "n0000000-0000-4000-8000-000000000003", title: "تمت مراجعة أداتك", body: "تمت الموافقة على نشر «مثقاب ١٠ مم - ملكي» وهي الآن ظاهرة للمستأجرين.", notificationType: "PUBLICATION", referenceType: null, referenceId: null, isRead: true, createdAt: "2026-11-30T12:00:00.000Z" },
  { id: "n0000000-0000-4000-8000-000000000004", title: "تم إغلاق طلبك", body: "أُغلق الطلب ORD-9B31C4 وأُعيد مبلغ التأمين كاملًا.", notificationType: "ORDER", referenceType: "ORDER", referenceId: orders[2].id, isRead: true, createdAt: "2026-11-17T09:01:00.000Z" },
];

const ownMedia = (slug: string) => [{ id: mockMediaId(slug, 0) }, { id: mockMediaId(slug, 1) }];

export const ownUnits: OwnUnit[] = [
  { id: "f1000000-0000-4000-8000-000000000001", title: "مثقاب ١٠ مم - ملكي", description: "جاهز للإيجار مع حقيبة.", rentalPrice: "41000.00", approvalStatus: "APPROVED", operationalStatus: "ACTIVE", shipmentStatus: "RECEIVED", conditionGrade: "EXCELLENT", variant: { name: "مثقاب ١٠ مم" }, media: ownMedia("drill") },
  { id: "f1000000-0000-4000-8000-000000000002", title: "منشار دائري - ملكي", description: "منشار بحالة جيدة.", rentalPrice: "52000.00", approvalStatus: "APPROVED", operationalStatus: "ACTIVE", shipmentStatus: "IN_TRANSIT", conditionGrade: "GOOD", variant: { name: "منشار دائري ١٨٥ مم" }, media: ownMedia("circular-saw") },
  { id: "f1000000-0000-4000-8000-000000000003", title: "سلم ألمنيوم - ملكي", description: "سلم ٤ أمتار.", rentalPrice: "30000.00", approvalStatus: "PENDING_REVIEW", operationalStatus: "ACTIVE", shipmentStatus: "NOT_APPROVED", conditionGrade: "GOOD", variant: { name: "سقالة ٤ أمتار" }, media: ownMedia("ladder") },
];

export const publicationRequests: PublicationRequest[] = [
  { id: "p0000000-0000-4000-8000-000000000001", title: "سلم ألمنيوم - ملكي", description: "سلم ٤ أمتار.", conditionGrade: "GOOD", rentalPrice: "30000.00", status: "PENDING", rejectionReason: null, unitId: ownUnits[2].id, createdAt: "2026-12-03T10:00:00.000Z", mediaIds: [mockMediaId("ladder", 0)] },
  { id: "p0000000-0000-4000-8000-000000000002", title: "مكنسة صناعية - ملكي", description: null, conditionGrade: "FAIR", rentalPrice: "22000.00", status: "REJECTED", rejectionReason: "الصور غير واضحة، يرجى رفع صور أوضح.", unitId: null, createdAt: "2026-12-01T10:00:00.000Z", mediaIds: [mockMediaId("vacuum", 0)] },
  { id: "p0000000-0000-4000-8000-000000000003", title: "منشار دائري - ملكي", description: "منشار بحالة جيدة.", conditionGrade: "GOOD", rentalPrice: "52000.00", status: "APPROVED", rejectionReason: null, unitId: ownUnits[1].id, createdAt: "2026-11-29T10:00:00.000Z", mediaIds: [mockMediaId("circular-saw", 0)] },
];

export const earnings: OwnerEarnings = {
  totals: { pending: "41000.00", approved: "123000.00", processing: "0.00", paid: "205000.00", failed: "0.00" },
  payouts: [
    { id: "po000000-0000-4000-8000-000000000001", amount: "205000.00", currency: "SYP", status: "PAID", createdAt: "2026-11-20T10:00:00.000Z" },
  ],
  nextCursor: null,
};

const reviewComments = ["أداة ممتازة ونظيفة، أنصح بها.", "حالتها جيدة وسلّمت في الموعد.", "تعمل بشكل ممتاز لكن الحقيبة كانت قديمة قليلًا.", "تجربة رائعة، سأستأجرها مرة أخرى.", "قوية وعملية للأعمال المنزلية."];
const reviewDates = ["2026-11-20", "2026-11-14", "2026-11-02", "2026-10-25", "2026-10-11"];

/** Deterministic demo reviews: some tools have none (so the empty state is visible), others have a few. */
export function reviewsOfUnit(unitId: string): UnitReview[] {
  const index = SEED_UNITS.findIndex((unit) => unit.id === unitId);
  if (index < 0 || index % 4 === 3) return [];
  const count = 1 + (index % 4);
  return Array.from({ length: count }, (_, step) => ({
    id: `r0000000-0000-4000-8000-${String(index * 10 + step).padStart(12, "0")}`,
    orderId: orders[2].id,
    orderItemId: null,
    unitId,
    rating: 5 - ((index + step) % 3 === 2 ? 1 : 0),
    comment: reviewComments[(index + step) % reviewComments.length],
    createdAt: `${reviewDates[(index + step) % reviewDates.length]}T12:00:00.000Z`,
  }));
}

export const myReviews: UnitReview[] = [];

export const customPackages: CustomPackage[] = [
  { id: "cp000000-0000-4000-8000-000000000001", name: "عدّتي للتركيب", description: "ما أحتاجه لتركيب الأثاث.", isActive: true, items: [
    { id: "ci000000-0000-4000-8000-000000000001", variantId: "e0000000-0000-4000-8000-000000000001", quantity: 1 },
    { id: "ci000000-0000-4000-8000-000000000002", variantId: "e0000000-0000-4000-8000-00000000000c", quantity: 1 },
  ] },
  { id: "cp000000-0000-4000-8000-000000000002", name: "تنظيف نهاية الأسبوع", description: null, isActive: true, items: [
    { id: "ci000000-0000-4000-8000-000000000003", variantId: "e0000000-0000-4000-8000-00000000000d", quantity: 1 },
  ] },
];

export { USER_ID };
