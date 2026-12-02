import type { PropsWithChildren } from "react";
import { QueryProviders } from "./QueryProviders";
import { I18nProvider } from "./I18nProvider";

export function AppProviders({ children }: PropsWithChildren) {
  return (
    <I18nProvider>
      <QueryProviders>{children}</QueryProviders>
    </I18nProvider>
  );
}