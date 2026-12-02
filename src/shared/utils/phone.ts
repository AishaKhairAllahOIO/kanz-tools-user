export const SYRIA_PHONE_PREFIX = "+963";

export function toLocalPhone(phone: string): string {
  let digits = phone.replace(/\D/g, "");
  if (digits.startsWith("00963")) digits = digits.slice(5);
  else if (digits.startsWith("963")) digits = digits.slice(3);
  else if (digits.startsWith("00")) digits = digits.slice(2);
  return digits.startsWith("0") ? digits.slice(1) : digits;
}

export function toInternationalPhone(phone: string): string {
  const localPhone = toLocalPhone(phone);
  return localPhone ? `${SYRIA_PHONE_PREFIX}${localPhone}` : "";
}
