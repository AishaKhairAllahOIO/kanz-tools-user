import { axiosClient, unwrap } from "../../../shared/api/axiosClient";
import type { ApiSuccess } from "../../../shared/api/api.types";
import { PROFILE_ENDPOINTS } from "./profile.endpoints";
import type {
  Address,
  AddressInput,
  AddressUpdate,
  ProfileUser,
  UpdateProfileRequest,
} from "../types/profile.types";

export const profileApiReal = {
  getMe: async (): Promise<ProfileUser> =>
    unwrap(await axiosClient.get<ApiSuccess<ProfileUser>>(PROFILE_ENDPOINTS.ME)),

  updateMe: async (payload: UpdateProfileRequest): Promise<ProfileUser> =>
    unwrap(
      await axiosClient.patch<ApiSuccess<ProfileUser>>(
        PROFILE_ENDPOINTS.ME,
        payload,
      ),
    ),

  getAddresses: async (): Promise<Address[]> =>
    unwrap(
      await axiosClient.get<ApiSuccess<Address[]>>(PROFILE_ENDPOINTS.ADDRESSES),
    ),

  getAddress: async (addressId: string): Promise<Address> =>
    (async () => {
      const address = (await profileApiReal.getAddresses()).find((item) => item.id === addressId);
      if (!address) throw new Error("Address not found.");
      return address;
    })(),

  createAddress: async (payload: AddressInput): Promise<Address> =>
    unwrap(
      await axiosClient.post<ApiSuccess<Address>>(
        PROFILE_ENDPOINTS.ADDRESSES,
        payload,
      ),
    ),

  updateAddress: async ({
    addressId,
    payload,
  }: {
    addressId: string;
    payload: AddressUpdate;
  }): Promise<Address> =>
    unwrap(
      await axiosClient.patch<ApiSuccess<Address>>(
        PROFILE_ENDPOINTS.ADDRESS(addressId),
        payload,
      ),
    ),

  deleteAddress: async (addressId: string): Promise<void> => {
    await axiosClient.delete(PROFILE_ENDPOINTS.ADDRESS(addressId));
  },
};
import { USE_MOCK } from "../../../shared/config/env";
import { profileApiMock } from "../mock/api.mock";

export const profileApi = USE_MOCK ? profileApiMock : profileApiReal;
