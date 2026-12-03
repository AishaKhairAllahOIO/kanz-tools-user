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

function getFieldErrorDetails(details: unknown): ApiFieldError[] {
  if (!Array.isArray(details)) return [];
  return details.filter((detail): detail is ApiFieldError => {
    if (typeof detail === "string") return true;
    if (!detail || typeof detail !== "object") return false;
    const candidate = detail as Record<string, unknown>;
    return typeof candidate.field === "string" && typeof candidate.message === "string";
  });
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
      details: body?.code === 'VALIDATION_ERROR'
        ? getFieldErrorDetails(body.details)
        : [],
      requestId: typeof requestIdHeader === 'string' ? requestIdHeader : undefined,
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