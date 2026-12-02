import type { Package } from "../../contracts/package.types";
import { mockPackages } from "./data";

const delay = <T>(value: T): Promise<T> =>
  new Promise((resolve) => globalThis.setTimeout(() => resolve(value), 150));

export const packagesApiMock = {
  getAll: async (): Promise<Package[]> =>
    delay(mockPackages.map((item) => ({ ...item, items: item.items?.map((packageItem) => ({ ...packageItem })) }))),
  getById: async (packageId: string): Promise<Package> => {
    const item = mockPackages.find((entry) => entry.id === packageId);
    if (!item) throw new Error("Package not found");
    return delay({ ...item, items: item.items?.map((packageItem) => ({ ...packageItem })) });
  },
};
