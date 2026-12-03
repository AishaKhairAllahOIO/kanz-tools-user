import type { PropsWithChildren } from "react";
import { useNavigate } from "react-router";
import { LANDING_PATHS } from "../../features/landing/.routes/landing.paths";
import { useDocumentTitle } from "../hooks/useDocumentTitle";

interface FeaturePageProps extends PropsWithChildren {
  title: string;
  description?: string;
  /** Keep the heading for screen readers only (pages whose design has no visible title). */
  hideTitle?: boolean;
  /** Where "رجوع" goes when there is no in-app history (deep link / refresh). Defaults to home. */
  backTo?: string;
  /** Hide the back button (hub pages). */
  hideBack?: boolean;
}

/** Back one step in the app's own history; falls back to a fixed route when the page was opened directly. */
function BackButton({ fallback }: { fallback: string }) {
  const navigate = useNavigate();
  const goBack = () => {
    const idx = (window.history.state as { idx?: number } | null)?.idx ?? 0;
    if (idx > 0) navigate(-1);
    else navigate(fallback, { replace: true });
  };
  return (
    <button type="button" className="kt-back" onClick={goBack}>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M9 6l6 6-6 6" />
      </svg>
      رجوع
    </button>
  );
}

/** Shell of every inner page: heading and a centred content column. */
export function FeaturePage({ title, description, hideTitle, backTo, hideBack, children }: FeaturePageProps) {
  useDocumentTitle(title);

  return (
    <main className="kt-scope kt-page">
      {!hideBack && <BackButton fallback={backTo ?? LANDING_PATHS.home} />}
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
