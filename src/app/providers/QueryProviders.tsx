import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { PropsWithChildren } from "react";
import { ApiError } from "../../shared/api/axiosError";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: (failureCount, error) => {
        if (error instanceof ApiError && error.status !== null) {
          if (error.status === 429) return failureCount < 3;
          if (error.status < 500) return false;
        }
        return failureCount < 3;
      },
      retryDelay: (attemptIndex, error) => {
        if (
          error instanceof ApiError &&
          error.status === 429 &&
          error.retryAfterSeconds !== undefined
        ) {
          return error.retryAfterSeconds * 1000;
        }
        return Math.min(1000 * 2 ** attemptIndex, 30_000);
      },
    },
  },
});

export function QueryProviders({ children }: PropsWithChildren) {
  return (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );
}