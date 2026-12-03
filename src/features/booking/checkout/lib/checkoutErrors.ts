import { toApiError } from "../../../../shared/api/axiosError";

/** Backend codes raised while quoting / confirming; some arrive as the message text instead of `code`. */
const MESSAGES: Record<string, string> = {
  QUOTE_EXPIRED: "انتهت صلاحية عرض السعر (30 دقيقة). أنشئ عرض سعر جديدًا ثم أكّد الطلب.",
  QUOTE_REISSUE_REQUIRED: "تغيّرت بيانات الطلب. أنشئ عرض سعر جديدًا ثم أكّد الطلب.",
  QUOTE_NOT_CONFIRMABLE: "تم استخدام عرض السعر هذا مسبقًا. أنشئ عرض سعر جديدًا.",
  QUOTE_NOT_FOUND: "عرض السعر غير موجود. أنشئ عرض سعر جديدًا.",
  DELIVERY_ZONE_CHANGED: "تغيّرت منطقة التوصيل. أنشئ عرض سعر جديدًا.",
  DELIVERY_ZONE_UNAVAILABLE: "عنوان التوصيل خارج مناطق الخدمة.",
  QUOTE_DELIVERY_UNRESOLVED: "منطقة هذا العنوان غير مفعّلة للتوصيل حاليًا. اختر عنوانًا آخر أو أعد حفظه من الخريطة.",
  UNIT_NOT_AVAILABLE: "الأداة غير متاحة في هذه الفترة. غيّر موعد الاستلام أو الإرجاع، أو اختر أداة أخرى.",
  UNIT_NOT_ELIGIBLE: "إحدى الأدوات غير متاحة للإيجار حاليًا.",
  OWNER_SELF_RENTAL: "لا يمكنك استئجار أداة تملكها.",
  INVALID_RENTAL_PERIOD: "فترة الإيجار غير صالحة: يجب أن يكون الإرجاع بعد الاستلام.",
  QUOTE_CART_EMPTY: "السلة فارغة. أضف أدوات أولًا.",
  QUOTE_INSURANCE_MISSING: "إحدى الأدوات ليس لها مبلغ تأمين فعّال، تعذر حساب السعر.",
  QUOTE_TECHNICIAN_FEE_MISSING: "تعذر حساب رسوم الفني. ألغِ طلب الفني من السلة أو حاول لاحقًا.",
  IDEMPOTENCY_KEY_REQUIRED: "تعذر إرسال الطلب. أعد المحاولة.",
  IDEMPOTENCY_KEY_REUSED: "تم إرسال هذا الطلب سابقًا. أنشئ عرض سعر جديدًا.",
  UNAUTHORIZED: "انتهت الجلسة. سجّل الدخول من جديد.",
  FORBIDDEN: "هذا الحساب لا يملك صلاحية الحجز (يلزم حساب عميل).",
  NETWORK_ERROR: "تعذر الاتصال بالخادم. تأكد من تشغيل الباك ثم أعد المحاولة.",
  TIMEOUT: "انتهت مهلة الطلب. أعد المحاولة.",
};

/** Codes after which the current quote is no longer usable and must be requested again. */
const RESET_CODES = new Set([
  "QUOTE_EXPIRED", "QUOTE_REISSUE_REQUIRED", "QUOTE_NOT_CONFIRMABLE", "QUOTE_NOT_FOUND",
  "DELIVERY_ZONE_CHANGED", "IDEMPOTENCY_KEY_REUSED", "UNIT_NOT_AVAILABLE",
]);

export interface CheckoutErrorInfo {
  message: string;
  /** The quote can no longer be confirmed. */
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
    // Unknown errors keep the server code visible so the cause can be traced.
    message: known ?? `${fallback} (${key}${api.message && api.message !== key ? `: ${api.message}` : ""})`,
  };
}
