import { USE_MOCK } from "@app/config/app.config";

type AnyFn = (...args: unknown[]) => unknown;

export function selectApi<T extends object>(real: T, loadMock: () => Promise<T>): T {
  if (!USE_MOCK) return real;
  let mock: Promise<T> | undefined;
  return new Proxy({} as T, {
    get: (_target, key) => (...args: unknown[]) => {
      mock ??= loadMock();
      return mock.then((api) => (api as Record<PropertyKey, AnyFn>)[key](...args));
    },
  });
}
