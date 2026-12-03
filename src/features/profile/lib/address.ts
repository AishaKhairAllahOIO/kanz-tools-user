import type { Address } from "../types/profile.types";

const TYPE_LABELS: Record<Address["addressType"], string> = {
  HOME: "المنزل",
  WORK: "العمل",
  OTHER: "عنوان آخر",
};

export function addressTitle(address: Address): string {
  return address.label || TYPE_LABELS[address.addressType];
}

export function addressLine(address: Address): string {
  return [address.city, address.area, address.street].filter(Boolean).join("، ");
}
