export interface ApiSuccess<T, M = undefined> {
  data: T;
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

export type ApiErrorCode = string;

export interface ApiErrorBody {
  code: ApiErrorCode;
  message: string;
  details: unknown;
}

export interface ApiErrorEnvelope {
  error: ApiErrorBody;
}