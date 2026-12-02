import type { CatalogUnit } from "../../core/contracts/product.types";
import { mockCatalogUnits } from "../../products/details/mock/data";
import type { OwnerEarnings, PublicationRequest } from "../types/provider.types";

export const mockPublicationRequests: PublicationRequest[] = [
  { id: "10000000-0000-4000-8000-000000000001", title: "مثقاب بوش", description: "مثقاب كهربائي بحالة جيدة.", conditionGrade: "GOOD", status: "PENDING", createdAt: "2026-11-28T10:00:00.000Z" },
  { id: "10000000-0000-4000-8000-000000000002", title: "منشار دائري", description: "منشار دائري للاستخدام المنزلي.", conditionGrade: "EXCELLENT", status: "APPROVED", createdAt: "2026-11-18T10:00:00.000Z" },
  { id: "10000000-0000-4000-8000-000000000003", title: "معدات رفع", status: "REJECTED", rejectionReason: "تعذر اعتماد طلب النشر.", createdAt: "2026-11-12T10:00:00.000Z" },
];

export const mockOwnerUnits: CatalogUnit[] = [
  { ...mockCatalogUnits[0], providerId: "22222222-2222-4222-8222-222222222221", title: "مثقاب بوش - ورشة الخطيب" },
  { ...mockCatalogUnits[2], providerId: "22222222-2222-4222-8222-222222222221", title: "صاروخ قص احترافي - ورشة الخطيب" },
  { ...mockCatalogUnits[4], providerId: "22222222-2222-4222-8222-222222222221", title: "آلة قص عشب - ورشة الخطيب" },
  {
    ...mockCatalogUnits[1],
    id: "80000000-0000-4000-8000-000000000009",
    providerId: "22222222-2222-4222-8222-222222222221",
    title: "مثقاب ماكيتا - تحت الصيانة",
    operationalStatus: "MAINTENANCE",
  },
  {
    ...mockCatalogUnits[3],
    id: "80000000-0000-4000-8000-000000000010",
    providerId: "22222222-2222-4222-8222-222222222221",
    title: "منشار دائري - بانتظار الموافقة",
    approvalStatus: "PENDING_REVIEW",
  },
];

export const mockOwnerEarnings: OwnerEarnings = {
  totals: { pending: "85000.00", approved: "180000.00", processing: "50000.00", paid: "620000.00", failed: "0.00" },
  payouts: [
    { id: "11000000-0000-4000-8000-000000000001", amount: "250000.00", currency: "SYP", payoutMethod: "BANK_TRANSFER", status: "PAID", paymentReference: "TR-2408", createdAt: "2026-11-20T09:00:00.000Z" },
    { id: "11000000-0000-4000-8000-000000000002", amount: "120000.00", currency: "SYP", payoutMethod: "CASH", status: "PROCESSING", createdAt: "2026-11-28T09:00:00.000Z" },
    { id: "11000000-0000-4000-8000-000000000003", amount: "50000.00", currency: "SYP", payoutMethod: "BANK_TRANSFER", status: "PENDING", createdAt: "2026-11-30T09:00:00.000Z" },
  ],
  nextCursor: null,
};
