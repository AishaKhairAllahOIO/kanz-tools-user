import axios from 'axios';
import type { ApiErrorEnvelope, ApiFieldError } from './api.types';

export const API_ERROR_CODES = {
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  BAD_REQUEST: 'BAD_REQUEST',
  UNAUTHORIZED: 'UNAUTHORIZED',
  INVALID_CREDENTIALS: 'INVALID_CREDENTIALS',
  REFRESH_TOKEN_INVALID: 'REFRESH_TOKEN_INVALID',
  REFRESH_TOKEN_EXPIRED: 'REFRESH_TOKEN_EXPIRED',
  REFRESH_TOKEN_REUSE: 'REFRESH_TOKEN_REUSE',
  TOKEN_EXPIRED: 'TOKEN_EXPIRED',
  TOKEN_INVALID: 'TOKEN_INVALID',
  TOKEN_REUSED: 'TOKEN_REUSED',
  RESET_TOKEN_INVALID: 'RESET_TOKEN_INVALID',
  PASSWORD_MISMATCH: 'PASSWORD_MISMATCH',
  FORBIDDEN: 'FORBIDDEN',
  PHONE_NOT_VERIFIED: 'PHONE_NOT_VERIFIED',
  ACCOUNT_DISABLED: 'ACCOUNT_DISABLED',
  NOT_FOUND: 'NOT_FOUND',
  CONFLICT: 'CONFLICT',
  PHONE_ALREADY_REGISTERED: 'PHONE_ALREADY_REGISTERED',
  OTP_INVALID: 'OTP_INVALID',
  OTP_EXPIRED: 'OTP_EXPIRED',
  OTP_ALREADY_USED: 'OTP_ALREADY_USED',
  OTP_ATTEMPTS_EXCEEDED: 'OTP_ATTEMPTS_EXCEEDED',
  RATE_LIMITED: 'RATE_LIMITED',
  AUTH_RATE_LIMIT_UNAVAILABLE: 'AUTH_RATE_LIMIT_UNAVAILABLE',
  OTP_DELIVERY_FAILED: 'OTP_DELIVERY_FAILED',
  SERVICE_UNAVAILABLE: 'SERVICE_UNAVAILABLE',
  TOO_MANY_REQUESTS: 'TOO_MANY_REQUESTS',
  IDEMPOTENCY_KEY_REUSED: 'IDEMPOTENCY_KEY_REUSED',
  QUOTE_EXPIRED: 'QUOTE_EXPIRED',
  ITEM_UNAVAILABLE: 'ITEM_UNAVAILABLE',
  INVALID_STATE_TRANSITION: 'INVALID_STATE_TRANSITION',
  INTERNAL_ERROR: 'INTERNAL_ERROR',
} as const;

export type ApiErrorKind = 'http' | 'network' | 'timeout' | 'unknown';

interface ApiErrorInit {
  kind: ApiErrorKind;
  code: string;
  message: string;
  status?: number | null;
  details?: ApiFieldError[];
  context?: Record<string, unknown>;
  requestId?: string;
  retryAfterSeconds?: number;
  originalError?: unknown;
}

export class ApiError extends Error {
  readonly kind: ApiErrorKind;
  readonly code: string;
  readonly status: number | null;
  readonly details: ApiFieldError[];
  readonly context?: Record<string, unknown>;
  readonly requestId?: string;
  readonly retryAfterSeconds?: number;
  readonly originalError?: unknown;

  constructor(init: ApiErrorInit) {
    super(init.message);
    this.name = 'ApiError';
    this.kind = init.kind;
    this.code = init.code;
    this.status = init.status ?? null;
    this.details = init.details ?? [];
    this.context = init.context;
    this.requestId = init.requestId;
    this.retryAfterSeconds = init.retryAfterSeconds;
    this.originalError = init.originalError;
  }
}

const MESSAGES = {
  network: 'تعذّر الاتصال بالخادم. تحقق من الإنترنت.',
  timeout: 'انتهت مهلة الطلب. حاول مرة أخرى.',
  validation: 'البيانات المدخلة غير صحيحة.',
  unauthorized: 'انتهت الجلسة. سجّل الدخول من جديد.',
  forbidden: 'ليس لديك صلاحية لهذا الإجراء.',
  notFound: 'العنصر المطلوب غير موجود.',
  conflict: 'تعذّر تنفيذ العملية بسبب تعارض مع الحالة الحالية.',
  tooMany: 'محاولات كثيرة. انتظر قليلاً ثم أعد المحاولة.',
  server: 'حدث خطأ في الخادم. حاول لاحقاً.',
  unknown: 'حدث خطأ غير متوقع.',
} as const;

const CODE_MESSAGES: Record<string, string> = {
  [API_ERROR_CODES.INVALID_CREDENTIALS]: 'رقم الهاتف أو كلمة المرور غير صحيحة.',
  [API_ERROR_CODES.PHONE_NOT_VERIFIED]: 'يجب تأكيد رقم الهاتف أولاً.',
  [API_ERROR_CODES.ACCOUNT_DISABLED]: 'الحساب موقوف.',
  [API_ERROR_CODES.RESET_TOKEN_INVALID]: 'رمز إعادة تعيين كلمة المرور غير صالح أو منتهي.',
  [API_ERROR_CODES.PASSWORD_MISMATCH]: 'تأكيد كلمة المرور غير مطابق.',
  [API_ERROR_CODES.REFRESH_TOKEN_INVALID]: 'انتهت الجلسة. سجّل الدخول من جديد.',
  [API_ERROR_CODES.REFRESH_TOKEN_EXPIRED]: 'انتهت الجلسة. سجّل الدخول من جديد.',
  [API_ERROR_CODES.REFRESH_TOKEN_REUSE]: 'انتهت الجلسة لحمايتها. سجّل الدخول من جديد.',
  [API_ERROR_CODES.TOKEN_EXPIRED]: 'انتهت صلاحية الجلسة. سجّل الدخول من جديد.',
  [API_ERROR_CODES.TOKEN_INVALID]: 'رمز الجلسة غير صالح. سجّل الدخول من جديد.',
  [API_ERROR_CODES.TOKEN_REUSED]: 'انتهت الجلسة لحمايتها. سجّل الدخول من جديد.',
  [API_ERROR_CODES.PHONE_ALREADY_REGISTERED]: 'رقم الهاتف مسجّل مسبقاً.',
  [API_ERROR_CODES.OTP_INVALID]: 'رمز التحقق غير صحيح.',
  [API_ERROR_CODES.OTP_EXPIRED]: 'انتهت صلاحية رمز التحقق.',
  [API_ERROR_CODES.OTP_ALREADY_USED]: 'تم استخدام رمز التحقق مسبقاً.',
  [API_ERROR_CODES.OTP_ATTEMPTS_EXCEEDED]: 'تجاوزت عدد محاولات التحقق. انتظر قبل المحاولة مجدداً.',
  [API_ERROR_CODES.IDEMPOTENCY_KEY_REUSED]: 'تم استخدام مفتاح العملية لبيانات مختلفة.',
  [API_ERROR_CODES.QUOTE_EXPIRED]: 'انتهت صلاحية عرض السعر. اطلب عرضاً جديداً.',
  [API_ERROR_CODES.ITEM_UNAVAILABLE]: 'إحدى الوحدات لم تعد متاحة للفترة المحددة.',
  [API_ERROR_CODES.INVALID_STATE_TRANSITION]: 'لا يمكن تنفيذ الإجراء في الحالة الحالية.',
  [API_ERROR_CODES.INTERNAL_ERROR]: MESSAGES.server,
};

function messageForStatus(status: number): string | null {
  if (status === 400 || status === 422) return MESSAGES.validation;
  if (status === 401) return MESSAGES.unauthorized;
  if (status === 403) return MESSAGES.forbidden;
  if (status === 404) return MESSAGES.notFound;
  if (status === 409) return MESSAGES.conflict;
  if (status === 429) return MESSAGES.tooMany;
  if (status >= 500) return MESSAGES.server;
  return null;
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError;
}

export function toApiError(error: unknown): ApiError {
  if (isApiError(error)) return error;

  if (axios.isAxiosError(error)) {
    // Timeout
    if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT') {
      return new ApiError({
        kind: 'timeout',
        code: 'TIMEOUT',
        message: error.message,
        originalError: error,
      });
    }

    if (!error.response) {
      return new ApiError({
        kind: 'network',
        code: 'NETWORK_ERROR',
        message: error.message,
        originalError: error,
      });
    }

    const { status, data } = error.response;
    const body = (data as Partial<ApiErrorEnvelope> | undefined)?.error;
    const requestIdHeader = error.response.headers['x-request-id'];
    const retryAfterHeader = error.response.headers['retry-after'];
    const retryAfterValue = typeof retryAfterHeader === 'number' || typeof retryAfterHeader === 'string'
      ? Number(retryAfterHeader)
      : Number.NaN;

    return new ApiError({
      kind: 'http',
      status,
      code: body?.code ?? `HTTP_${status}`,
      message: body?.message ?? error.message,
      details: body?.code === 'VALIDATION_ERROR' && Array.isArray(body.details)
        ? body.details
        : [],
      context: body?.context,
      requestId: body?.requestId ?? (typeof requestIdHeader === 'string' ? requestIdHeader : undefined),
      retryAfterSeconds: Number.isInteger(retryAfterValue) && retryAfterValue >= 0
        ? retryAfterValue
        : undefined,
      originalError: error,
    });
  }

  return new ApiError({
    kind: 'unknown',
    code: 'UNKNOWN_ERROR',
    message: error instanceof Error ? error.message : String(error),
    originalError: error,
  });
}


export function getErrorMessage(error: unknown, fallback?: string): string {
  const apiError = toApiError(error);

  const byCode = CODE_MESSAGES[apiError.code];
  if (byCode) return byCode;

  if (apiError.kind === 'network') return MESSAGES.network;
  if (apiError.kind === 'timeout') return MESSAGES.timeout;

  if (apiError.kind === 'http' && apiError.status !== null) {
    const byStatus = messageForStatus(apiError.status);
    if (byStatus) return byStatus;
  }

  return fallback ?? MESSAGES.unknown;
}

export function getFieldErrors(error: unknown): Record<string, string> {
  const result: Record<string, string> = {};
  for (const detail of toApiError(error).details) {
    if (typeof detail !== 'string' && detail.field && !(detail.field in result)) {
      result[detail.field] = detail.message;
      continue;
    }
    if (typeof detail === 'string') {
      const match = detail.match(/^([A-Za-z][A-Za-z0-9_.]*)\s+(?:must|should|is)\b/i);
      if (match && !(match[1] in result)) result[match[1]] = detail;
    }
  }
  return result;
}

export function hasErrorCode(error: unknown, code: string): boolean {
  return toApiError(error).code === code;
}

export function hasErrorStatus(error: unknown, ...statuses: number[]): boolean {
  const { status } = toApiError(error);
  return status !== null && statuses.includes(status);
}