import { toApiError } from "@shared/api/ErrorClient";
import { t } from "@shared/i18n";

const MESSAGES: Record<string, string> = {
  QUOTE_EXPIRED: t("checkout:apiErrors.QUOTE_EXPIRED"),
  QUOTE_REISSUE_REQUIRED: t("checkout:apiErrors.QUOTE_REISSUE_REQUIRED"),
  QUOTE_NOT_CONFIRMABLE: t("checkout:apiErrors.QUOTE_NOT_CONFIRMABLE"),
  QUOTE_NOT_FOUND: t("checkout:apiErrors.QUOTE_NOT_FOUND"),
  DELIVERY_ZONE_CHANGED: t("checkout:apiErrors.DELIVERY_ZONE_CHANGED"),
  DELIVERY_ZONE_UNAVAILABLE: t("checkout:apiErrors.DELIVERY_ZONE_UNAVAILABLE"),
  QUOTE_DELIVERY_UNRESOLVED: t("checkout:apiErrors.QUOTE_DELIVERY_UNRESOLVED"),
  UNIT_NOT_AVAILABLE: t("checkout:apiErrors.UNIT_NOT_AVAILABLE"),
  UNIT_NOT_ELIGIBLE: t("checkout:apiErrors.UNIT_NOT_ELIGIBLE"),
  OWNER_SELF_RENTAL: t("checkout:apiErrors.OWNER_SELF_RENTAL"),
  INVALID_RENTAL_PERIOD: t("checkout:apiErrors.INVALID_RENTAL_PERIOD"),
  QUOTE_CART_EMPTY: t("checkout:apiErrors.QUOTE_CART_EMPTY"),
  QUOTE_INSURANCE_MISSING: t("checkout:apiErrors.QUOTE_INSURANCE_MISSING"),
  QUOTE_TECHNICIAN_FEE_MISSING: t("checkout:apiErrors.QUOTE_TECHNICIAN_FEE_MISSING"),
  IDEMPOTENCY_KEY_REQUIRED: t("checkout:apiErrors.IDEMPOTENCY_KEY_REQUIRED"),
  IDEMPOTENCY_KEY_REUSED: t("checkout:apiErrors.IDEMPOTENCY_KEY_REUSED"),
  UNAUTHORIZED: t("checkout:apiErrors.UNAUTHORIZED"),
  FORBIDDEN: t("checkout:apiErrors.FORBIDDEN"),
  NETWORK_ERROR: t("checkout:apiErrors.NETWORK_ERROR"),
  TIMEOUT: t("checkout:apiErrors.TIMEOUT"),
};

const RESET_CODES = new Set([
  "QUOTE_EXPIRED", "QUOTE_REISSUE_REQUIRED", "QUOTE_NOT_CONFIRMABLE", "QUOTE_NOT_FOUND",
  "DELIVERY_ZONE_CHANGED", "IDEMPOTENCY_KEY_REUSED", "UNIT_NOT_AVAILABLE",
]);

export interface CheckoutErrorInfo {
  message: string;
  resetQuote: boolean;
  code: string;
}

export function describeCheckoutError(error: unknown, fallback: string): CheckoutErrorInfo {
  const api = toApiError(error);
  const key = [api.code, api.message].find((value) => value in MESSAGES) ?? api.code;
  const known = MESSAGES[key];
  return {
    code: key,
    resetQuote: RESET_CODES.has(key),
    message: known ?? `${fallback} (${key}${api.message && api.message !== key ? `: ${api.message}` : ""})`,
  };
}
