
const configuredCode = (import.meta.env.VITE_PHONE_COUNTRY_CODE as string | undefined)?.trim();

export const PHONE_COUNTRY_CODE = configuredCode && /^\+[1-9]\d{0,3}$/.test(configuredCode) ? configuredCode : "+963";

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
