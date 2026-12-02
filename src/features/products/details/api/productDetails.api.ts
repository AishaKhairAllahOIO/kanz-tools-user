import { axiosClient, unwrap } from "../../../../shared/api/axiosClient";
import type { ApiSuccess } from "../../../../shared/api/api.types";
import type {
  CatalogUnit,
  ProductDetails,
} from "../../../core/contracts/product.types";
import { PRODUCT_DETAILS_ENDPOINTS } from "./productDetails.endpoints";

export const productDetailsApiReal = {
  getProduct: async (productId: string): Promise<ProductDetails> =>
    unwrap(
      await axiosClient.get<ApiSuccess<ProductDetails>>(
        PRODUCT_DETAILS_ENDPOINTS.PRODUCT(productId),
      ),
    ),

  getVariantUnits: async (
    variantId: string,
  ): Promise<CatalogUnit[]> =>
    (await axiosClient.get<ApiSuccess<CatalogUnit[]>>(PRODUCT_DETAILS_ENDPOINTS.UNITS))
      .data.data.filter((unit) => unit.variant?.id === variantId),

  getUnit: async (unitId: string): Promise<CatalogUnit> =>
    unwrap(
      await axiosClient.get<ApiSuccess<CatalogUnit>>(
        PRODUCT_DETAILS_ENDPOINTS.UNIT(unitId),
      ),
    ),
};
import { USE_MOCK } from "../../../../shared/config/env";
import { productDetailsApiMock } from "../mock/api.mock";

export const productDetailsApi = USE_MOCK
  ? productDetailsApiMock
  : productDetailsApiReal;
