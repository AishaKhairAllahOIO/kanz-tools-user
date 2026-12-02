export interface ApiSuccess<T, M = undefined> {
  data: T;
  meta?: M;
}

export interface ApiListSuccess<T, M extends PageMeta | CursorMeta> {
  data: T[] | {
    items: T[];
    nextCursor: string | null;
  };
  meta?: M;
}

export interface PageMeta {
  page: number;
  perPage: number;
  total: number;
  lastPage: number;
}

export interface CursorMeta {
  nextCursor: string | null;
  hasMore: boolean;
}

export interface ApiFieldErrorObject {
  field: string;
  message: string;
}

export type ApiFieldError = string | ApiFieldErrorObject;

export type ApiErrorCode =
  | "VALIDATION_ERROR"
  | "BAD_REQUEST"
  | "UNAUTHORIZED"
  | "INVALID_CREDENTIALS"
  | "REFRESH_TOKEN_INVALID"
  | "REFRESH_TOKEN_EXPIRED"
  | "REFRESH_TOKEN_REUSE"
  | "TOKEN_EXPIRED"
  | "TOKEN_INVALID"
  | "TOKEN_REUSED"
  | "RESET_TOKEN_INVALID"
  | "PASSWORD_MISMATCH"
  | "FORBIDDEN"
  | "PHONE_NOT_VERIFIED"
  | "ACCOUNT_DISABLED"
  | "NOT_FOUND"
  | "CONFLICT"
  | "PHONE_ALREADY_REGISTERED"
  | "OTP_INVALID"
  | "OTP_EXPIRED"
  | "OTP_ALREADY_USED"
  | "OTP_ATTEMPTS_EXCEEDED"
  | "RATE_LIMITED"
  | "AUTH_RATE_LIMIT_UNAVAILABLE"
  | "OTP_DELIVERY_FAILED"
  | "SERVICE_UNAVAILABLE"
  | "TOO_MANY_REQUESTS"
  | "IDEMPOTENCY_KEY_REUSED"
  | "QUOTE_EXPIRED"
  | "ITEM_UNAVAILABLE"
  | "INVALID_STATE_TRANSITION"
  | "INTERNAL_ERROR";

export interface ApiErrorBody {
  code: ApiErrorCode;
  message: string;
  details?: ApiFieldError[];
  context?: Record<string, unknown>;
  requestId?: string;
}

export interface ApiErrorEnvelope {
  error: ApiErrorBody;
}

export interface Paginated<T, M extends PageMeta | CursorMeta = PageMeta> {
  items: T[];
  meta: M;
}

export type CursorPaginated<T> = Paginated<T, CursorMeta>;