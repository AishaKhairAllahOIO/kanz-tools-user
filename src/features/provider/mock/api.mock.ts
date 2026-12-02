import type { CursorPaginated } from "../../../shared/api/api.types";
import type { CatalogUnit } from "../../core/contracts/product.types";
import type { OwnerEarnings, PublicationRequest } from "../types/provider.types";
import { mockOwnerEarnings, mockOwnerUnits, mockPublicationRequests } from "./data";

const publicationRequests = mockPublicationRequests.map((item) => ({ ...item }));
const ownerUnits = mockOwnerUnits.map((item) => ({ ...item }));
const delay = <T>(value: T): Promise<T> =>
  new Promise((resolve) => globalThis.setTimeout(() => resolve(value), 150));

export const providerApiMock = {
  getMyPublicationRequests: async (): Promise<CursorPaginated<PublicationRequest>> =>
    delay({
      items: publicationRequests.map((item) => ({ ...item })),
      meta: { nextCursor: null, hasMore: false },
    }),

  getMyPublicationRequest: async (requestId: string): Promise<PublicationRequest> => {
    const request = publicationRequests.find((item) => item.id === requestId);
    if (!request) throw new Error("Publication request not found.");
    return delay({ ...request });
  },

  listMyUnits: async (): Promise<CursorPaginated<CatalogUnit>> =>
    delay({
      items: ownerUnits.map((item) => ({ ...item })),
      meta: { nextCursor: null, hasMore: false },
    }),

  getUnit: async (unitId: string): Promise<CatalogUnit> => {
    const unit = ownerUnits.find((item) => item.id === unitId);
    if (!unit) throw new Error("Unit not found.");
    return delay({ ...unit });
  },

  retireMyUnit: async (unitId: string): Promise<unknown> => {
    const index = ownerUnits.findIndex((item) => item.id === unitId);
    if (index < 0) throw new Error("Unit not found.");
    ownerUnits[index] = { ...ownerUnits[index], operationalStatus: "RETIRED" };
    return delay({ retired: true });
  },

  getOwnerEarnings: async (): Promise<OwnerEarnings> =>
    delay({
      ...mockOwnerEarnings,
      totals: { ...mockOwnerEarnings.totals },
      payouts: mockOwnerEarnings.payouts.map((item) => ({ ...item })),
    }),
};
