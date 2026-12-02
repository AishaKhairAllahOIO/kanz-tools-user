import axios, {
  type AxiosError,
  type AxiosRequestConfig,
  type AxiosResponse,
  type InternalAxiosRequestConfig,
} from 'axios';
import type {
  ApiErrorEnvelope,
  ApiListSuccess,
  ApiSuccess,
  CursorMeta,
  PageMeta,
} from './api.types';
import { toApiError } from './axiosError';

const baseURL = import.meta.env.VITE_API_BASE_URL as string | undefined;

if (!baseURL) {
  throw new Error('VITE_API_BASE_URL is not set. Add it to your .env file.');
}

const TIMEOUT_MS = 15_000;

export const axiosClient = axios.create({
  baseURL,
  timeout: TIMEOUT_MS,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

const refreshClient = axios.create({
  baseURL,
  timeout: TIMEOUT_MS,
  headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
});

const PUBLIC_PATHS = [
  '/auth/register',
  '/auth/verify-otp',
  '/auth/resend-otp',
  '/auth/login',
  '/auth/forgot-password',
  '/auth/forgot-password/verify-otp',
  '/auth/reset-password',
  '/auth/refresh-token',
];

function isPublicPath(url: string | undefined): boolean {
  if (!url) return false;
  const path = url.split('?')[0];
  return PUBLIC_PATHS.includes(path) || path === '/categories' ||
    path.startsWith('/categories/') || path === '/products' ||
    path.startsWith('/products/') || path === '/packages' ||
    path.startsWith('/packages/');
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface AxiosAuthBridge {
  getAccessToken: () => string | null;
  getRefreshToken: () => string | null;
  onTokensRefreshed: (tokens: AuthTokens) => void;
  onAuthFailure: () => void;
}

let bridge: AxiosAuthBridge | null = null;

export function configureAxiosAuth(config: AxiosAuthBridge): void {
  bridge = config;
}

axiosClient.interceptors.request.use((config) => {
  const token = bridge?.getAccessToken();
  if (token && !isPublicPath(config.url) && !config.headers.has('Authorization')) {
    config.headers.set('Authorization', `Bearer ${token}`);
  }
  return config;
});


type RetriableConfig = InternalAxiosRequestConfig & { _retry?: boolean };

const AUTH_PATH = '/auth/';

const INVALID_REFRESH_CODES = new Set([
  'UNAUTHORIZED',
  'REFRESH_TOKEN_INVALID',
  'REFRESH_TOKEN_EXPIRED',
  'REFRESH_TOKEN_REUSE',
  'TOKEN_EXPIRED',
  'TOKEN_INVALID',
  'TOKEN_REUSED',
]);

let refreshPromise: Promise<AuthTokens> | null = null;

async function requestNewTokens(): Promise<AuthTokens> {
  const refreshToken = bridge?.getRefreshToken();
  if (!refreshToken) throw new Error('No refresh token');

  const response = await refreshClient.post<ApiSuccess<AuthTokens>>('/auth/refresh-token', { refreshToken });
  const { accessToken, refreshToken: newRefreshToken } = response.data.data;
  const tokens: AuthTokens = { accessToken, refreshToken: newRefreshToken };

  bridge?.onTokensRefreshed(tokens);
  return tokens;
}

function refreshTokens(): Promise<AuthTokens> {
  refreshPromise ??= requestNewTokens().finally(() => {
    refreshPromise = null;
  });
  return refreshPromise;
}

async function getFreshAccessToken(failed: RetriableConfig): Promise<string> {
  const current = bridge?.getAccessToken();
  const sent = String(failed.headers.get('Authorization') ?? '').replace(/^Bearer /, '');

  if (current && sent && current !== sent) return current;

  const tokens = await refreshTokens();
  return tokens.accessToken;
}

function shouldTryRefresh(error: AxiosError, config?: RetriableConfig): config is RetriableConfig {
  if (!isUnauthorizedAccess(error, config)) return false;
  if (!config || config._retry) return false;
  if (config.url?.includes(AUTH_PATH) && !config.url.includes('/auth/logout')) return false;
  return Boolean(bridge?.getRefreshToken());
}

function isUnauthorizedAccess(error: AxiosError, config?: RetriableConfig): boolean {
  if (error.response?.status !== 401 || !config || isPublicPath(config.url)) return false;
  const body = error.response.data as Partial<ApiErrorEnvelope> | undefined;
  return body?.error?.code === 'UNAUTHORIZED';
}

axiosClient.interceptors.response.use(
  (response) => response,
  async (error: unknown) => {
    if (axios.isCancel(error)) return Promise.reject(error);
    if (!axios.isAxiosError(error)) return Promise.reject(toApiError(error));

    const original = error.config as RetriableConfig | undefined;
    if (isUnauthorizedAccess(error, original) && !bridge?.getRefreshToken()) {
      bridge?.onAuthFailure();
      return Promise.reject(toApiError(error));
    }

    if (shouldTryRefresh(error, original)) {
      original._retry = true;

      let accessToken: string;
      try {
        accessToken = await getFreshAccessToken(original);
      } catch (refreshError) {
        const refreshApiError = toApiError(refreshError);
        if (INVALID_REFRESH_CODES.has(refreshApiError.code)) {
          bridge?.onAuthFailure();
        }
        return Promise.reject(refreshApiError);
      }

      original.headers.set('Authorization', `Bearer ${accessToken}`);
      return axiosClient(original); // a failure here goes through this interceptor again as an ApiError
    }

    return Promise.reject(toApiError(error));
  },
);

export function unwrap<T>(response: AxiosResponse<ApiSuccess<T>>): T {
  return response.data.data;
}

export function unwrapList<T, M extends PageMeta | CursorMeta>(
  response: AxiosResponse<ApiListSuccess<T, M>>,
): { items: T[]; meta: M } {
  const { data, meta } = response.data;
  if (Array.isArray(data)) {
    if (!meta || (!isPageMeta(meta) && !isCursorMeta(meta))) {
      throw new Error('Paginated API response is missing valid metadata.');
    }
    return { items: data, meta: meta as M };
  }

  if (!isCursorListData<T>(data)) {
    throw new Error('Paginated API response must contain items and a nextCursor.');
  }

  const cursorMeta = meta && isCursorMeta(meta)
    ? meta
    : { nextCursor: data.nextCursor, hasMore: data.nextCursor !== null };
  return { items: data.items, meta: cursorMeta as M };
}

function isPageMeta(value: unknown): value is PageMeta {
  if (!value || typeof value !== 'object') return false;
  const meta = value as Partial<PageMeta>;
  return typeof meta.page === 'number' && Number.isInteger(meta.page) && meta.page >= 1 &&
    typeof meta.perPage === 'number' && Number.isInteger(meta.perPage) &&
    meta.perPage >= 1 && meta.perPage <= 100 &&
    typeof meta.total === 'number' && Number.isInteger(meta.total) && meta.total >= 0 &&
    typeof meta.lastPage === 'number' && Number.isInteger(meta.lastPage) && meta.lastPage >= 1;
}

function isCursorMeta(value: unknown): value is CursorMeta {
  if (!value || typeof value !== 'object') return false;
  const meta = value as Partial<CursorMeta>;
  return (typeof meta.nextCursor === 'string' || meta.nextCursor === null) &&
    typeof meta.hasMore === 'boolean';
}

function isCursorListData<T>(value: unknown): value is { items: T[]; nextCursor: string | null } {
  if (!value || typeof value !== 'object') return false;
  const data = value as { items?: unknown; nextCursor?: unknown };
  return Array.isArray(data.items) &&
    (typeof data.nextCursor === 'string' || data.nextCursor === null);
}

export function createIdempotencyKey(): string {
  return crypto.randomUUID();
}

export function withIdempotencyKey(key: string): AxiosRequestConfig {
  if (key.length < 1 || key.length > 255) {
    throw new RangeError('Idempotency-Key must contain between 1 and 255 characters.');
  }
  return { headers: { 'Idempotency-Key': key } };
}