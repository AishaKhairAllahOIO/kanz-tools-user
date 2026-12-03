import type { PropsWithChildren } from "react";
import { useDocumentTitle } from "../hooks/useDocumentTitle";

interface FeaturePageProps extends PropsWithChildren {
  title: string;
  description?: string;
  /** Keep the heading for screen readers only (pages whose design has no visible title). */
  hideTitle?: boolean;
}

/** Shell of every inner page: heading and a centred content column. */
export function FeaturePage({ title, description, hideTitle, children }: FeaturePageProps) {
  useDocumentTitle(title);

  return (
    <main className="kt-scope kt-page">
      {hideTitle ? (
        <h1 className="kt-sr-only">{title}</h1>
      ) : (
        <header className="kt-page__head">
          <h1 className="kt-page__title">{title}</h1>
          {description && <p className="kt-page__desc">{description}</p>}
        </header>
      )}
      {children}
    </main>
  );
}
