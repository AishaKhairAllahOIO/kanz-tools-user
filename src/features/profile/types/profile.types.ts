export interface ProfileUser {
  id: string;
  fullName: string;
  phone: string;
  status: "ACTIVE" | "SUSPENDED" | "DELETED";
  phoneVerifiedAt: string | null;
  provider: { userId: string } | null;
}

export interface UpdateProfileRequest {
  fullName?: string | null;
}

export type AddressType = "HOME" | "WORK" | "OTHER";

export interface AddressInput {
  addressType?: AddressType;
  label?: string | null;
  city: string;
  area: string;
  street?: string | null;
  isDefault?: boolean;
}

export type AddressUpdate = Partial<AddressInput>;

export interface Address {
  id: string;
  userId: string;
  addressType: AddressType;
  label: string | null;
  city: string;
  area: string;
  street: string | null;
  isDefault: boolean;
  createdAt: string;
  recipientName: string | null;
  recipientPhone: string | null;
  country: string | null;
  building: string | null;
  floor: string | null;
  apartment: string | null;
  latitude: string | null;
  longitude: string | null;
  additionalDirections: string | null;
}

