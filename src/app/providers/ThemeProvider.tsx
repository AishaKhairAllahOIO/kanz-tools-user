import { useEffect } from "react";
import type { PropsWithChildren } from "react";

export function ThemeProvider({ children }: PropsWithChildren) {
  useEffect(() => {
    document.documentElement.dataset.theme = "light";
  }, []);
  return <>{children}</>;
}
