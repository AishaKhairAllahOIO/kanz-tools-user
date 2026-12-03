/**
 * Country code shown in front of every phone field and prepended before calling the API.
 * Defaults to Syria; override with VITE_PHONE_COUNTRY_CODE (for example "+1" to sign in with the
 * backend's development accounts, which use +1 202 555 01xx numbers).
 */
const configuredCode = (import.meta.env.VITE_PHONE_COUNTRY_CODE as string | undefined)?.trim();

export const PHONE_COUNTRY_CODE = configuredCode && /^\+[1-9]\d{0,3}$/.test(configuredCode) ? configuredCode : "+963";

/** Kept for existing imports. */
export const SYRIA_PHONE_PREFIX = PHONE_COUNTRY_CODE;

const COUNTRY_DIGITS = PHONE_COUNTRY_CODE.slice(1);

export function toLocalPhone(phone: string): string {
  let digits = phone.replace(/\D/g, "");
  if (digits.startsWith(`00${COUNTRY_DIGITS}`)) digits = digits.slice(COUNTRY_DIGITS.length + 2);
  else if (digits.length > COUNTRY_DIGITS.length + 4 && digits.startsWith(COUNTRY_DIGITS)) digits = digits.slice(COUNTRY_DIGITS.length);
  else if (digits.startsWith("00")) digits = digits.slice(2);
  return digits.startsWith("0") ? digits.slice(1) : digits;
}

export function toInternationalPhone(phone: string): string {
  const localPhone = toLocalPhone(phone);
  return localPhone ? `${PHONE_COUNTRY_CODE}${localPhone}` : "";
}
