import type { Address, AddressInput, AddressUpdate, ProfileUser, UpdateProfileRequest } from "../types/profile.types";
import { mockAddresses, mockProfile } from "./data";

let profile: ProfileUser = { ...mockProfile };
let addresses = mockAddresses.map((address) => ({ ...address }));
const delay = <T>(value: T): Promise<T> =>
  new Promise((resolve) => globalThis.setTimeout(() => resolve(value), 150));

export const profileApiMock = {
  getMe: async (): Promise<ProfileUser> => delay({ ...profile }),
  updateMe: async (payload: UpdateProfileRequest): Promise<ProfileUser> => {
    if (payload.fullName !== null && payload.fullName !== undefined) {
      profile = { ...profile, fullName: payload.fullName };
    }
    return delay({ ...profile });
  },
  getAddresses: async (): Promise<Address[]> => delay(addresses.map((address) => ({ ...address }))),
  getAddress: async (addressId: string): Promise<Address> => {
    const address = addresses.find((item) => item.id === addressId);
    if (!address) throw new Error("Address not found");
    return delay({ ...address });
  },
  createAddress: async (payload: AddressInput): Promise<Address> => {
    if (payload.isDefault) {
      addresses = addresses.map((item) => ({ ...item, isDefault: false }));
    }
    const address: Address = {
      id: crypto.randomUUID(),
      userId: mockProfile.id,
      addressType: payload.addressType ?? "OTHER",
      label: payload.label ?? null,
      city: payload.city,
      area: payload.area,
      street: payload.street ?? null,
      isDefault: payload.isDefault ?? false,
      createdAt: new Date().toISOString(),
      recipientName: null,
      recipientPhone: null,
      country: null,
      building: null,
      floor: null,
      apartment: null,
      latitude: null,
      longitude: null,
      additionalDirections: null,
    };
    addresses.push(address);
    return delay({ ...address });
  },
  updateAddress: async ({ addressId, payload }: { addressId: string; payload: AddressUpdate }): Promise<Address> => {
    const index = addresses.findIndex((address) => address.id === addressId);
    if (index < 0) throw new Error("Address not found");
    if (payload.isDefault) {
      addresses = addresses.map((address) => ({ ...address, isDefault: false }));
    }
    addresses[index] = { ...addresses[index], ...payload };
    return delay({ ...addresses[index] });
  },
  deleteAddress: async (addressId: string): Promise<void> => {
    addresses = addresses.filter((address) => address.id !== addressId);
    await delay(undefined);
  },
};
