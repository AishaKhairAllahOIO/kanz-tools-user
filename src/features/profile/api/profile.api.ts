import { axiosClient, unwrap } from "../../../shared/api/axiosClient";
import type { ApiSuccess } from "../../../shared/api/api.types";
import { z } from "zod";
import { PROFILE_ENDPOINTS } from "./profile.endpoints";
import {
  accountProfileSchema,
  addressInputSchema,
  addressPatchSchema,
  addressRecordSchema,
  updateProfileSchema,
} from "../schemas/profile.schema";
import type {
  Address,
  AddressInput,
  AddressUpdate,
  ProfileUser,
  UpdateProfileRequest,
} from "../types/profile.types";

export const profileApiReal = {
  getMe: async (): Promise<ProfileUser> =>
    accountProfileSchema.parse(
      unwrap(await axiosClient.get<ApiSuccess<ProfileUser>>(PROFILE_ENDPOINTS.ME)),
    ),

  updateMe: async (payload: UpdateProfileRequest): Promise<ProfileUser> =>
    accountProfileSchema.parse(unwrap(
      await axiosClient.patch<ApiSuccess<ProfileUser>>(
        PROFILE_ENDPOINTS.ME,
        updateProfileSchema.parse(payload),
      ),
    )),

  getAddresses: async (): Promise<Address[]> =>
    z.array(addressRecordSchema).parse(
      unwrap(await axiosClient.get<ApiSuccess<Address[]>>(PROFILE_ENDPOINTS.ADDRESSES)),
    ),

  getAddress: async (addressId: string): Promise<Address> =>
    (async () => {
      const address = (await profileApiReal.getAddresses()).find((item) => item.id === addressId);
      if (!address) throw new Error("Address not found.");
      return address;
    })(),

  createAddress: async (payload: AddressInput): Promise<Address> =>
    addressRecordSchema.parse(unwrap(
      await axiosClient.post<ApiSuccess<Address>>(
        PROFILE_ENDPOINTS.ADDRESSES,
        addressInputSchema.parse(payload),
      ),
    )),

  updateAddress: async ({
    addressId,
    payload,
  }: {
    addressId: string;
    payload: AddressUpdate;
  }): Promise<Address> =>
    addressRecordSchema.parse(unwrap(
      await axiosClient.patch<ApiSuccess<Address>>(
        PROFILE_ENDPOINTS.ADDRESS(z.string().guid().parse(addressId)),
        addressPatchSchema.parse(payload),
      ),
    )),

  deleteAddress: async (addressId: string): Promise<void> => {
    z.null().parse(
      unwrap(await axiosClient.delete<ApiSuccess<null>>(
        PROFILE_ENDPOINTS.ADDRESS(z.string().guid().parse(addressId)),
      )),
    );
  },
};
import { USE_MOCK } from "../../../shared/config/env";
import { profileApiMock } from "../mock/api.mock";

export const profileApi = USE_MOCK ? profileApiMock : profileApiReal;
