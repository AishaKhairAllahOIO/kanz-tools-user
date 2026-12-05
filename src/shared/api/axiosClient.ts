import axios, {
  type AxiosError,
  type AxiosRequestConfig,
  type AxiosResponse,
  type InternalAxiosRequestConfig,
} from 'axios';
import type {
  ApiErrorEnvelope,
  ApiSuccess,
} from './api.types';
import { toApiError } from './ApiError';

const configuredBaseURL = import.meta.env.VITE_API_BASE_URL as string | undefined;

if (!configuredBaseURL) {
  throw new Error('VITE_API_BASE_URL is not set. Add it to your .env file.');
}

const API_BASE_PATH = "/api/v1";
const baseURL = configuredBaseURL.replace(/\/+$/, "");
if (!baseURL.endsWith(API_BASE_PATH)) {
  throw new Error(`VITE_API_BASE_URL must end with ${API_BASE_PATH}.`);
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
  return PUBLIC_PATHS.includes(path) || path === '/packages' ||
    path.startsWith('/packages/');
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  refreshExpiresIn: number;
}

export interface AxiosAuthBridge {
  getAccessToken: () => string | null;
  getRefreshToken: () => string | null;
  onTokensRefreshed: (tokens: AuthTokens) => void;
  onAuthFailure: () => void;
}

/** Light runtime check of the refresh response (kept zod-free so the validation library stays out of the first-load bundle). */
function parseAuthTokens(value: unknown): AuthTokens {
  const data = value as Partial<Record<keyof AuthTokens, unknown>> | null;
  if (
    !data ||
    typeof data.accessToken !== 'string' ||
    typeof data.refreshToken !== 'string' ||
    !Number.isInteger(data.expiresIn) ||
    !Number.isInteger(data.refreshExpiresIn)
  ) {
    throw new Error('Invalid refresh-token response');
  }
  return data as AuthTokens;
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
  'ACCOUNT_DISABLED',
  'TOKEN_EXPIRED',
  'TOKEN_INVALID',
  'TOKEN_REUSED',
  'VALIDATION_ERROR',
]);

let refreshPromise: Promise<AuthTokens> | null = null;

async function requestNewTokens(): Promise<AuthTokens> {
  const refreshToken = bridge?.getRefreshToken();
  if (!refreshToken) throw new Error('No refresh token');

  const response = await refreshClient.post<ApiSuccess<unknown>>('/auth/refresh-token', { refreshToken });
  const tokens = parseAuthTokens(response.data.data);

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
      return axiosClient(original);
    }

    return Promise.reject(toApiError(error));
  },
);

export function unwrap<T>(response: AxiosResponse<ApiSuccess<T>>): T {
  return response.data.data;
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