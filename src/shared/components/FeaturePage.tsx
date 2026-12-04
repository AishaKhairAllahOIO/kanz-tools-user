import type { PropsWithChildren } from "react";
import { useNavigate } from "react-router";
import { LANDING_PATHS } from "@features/landing/routes";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { useTranslation } from "react-i18next";

interface FeaturePageProps extends PropsWithChildren {
  title: string;
  description?: string;
  hideTitle?: boolean;
  backTo?: string;
  hideBack?: boolean;
}

export function BackButton({ fallback }: { fallback: string }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const goBack = () => {
    const idx = (window.history.state as { idx?: number } | null)?.idx ?? 0;
    if (idx > 0) navigate(-1);
    else navigate(fallback, { replace: true });
  };
  return (
    <button type="button" className="kt-back" onClick={goBack}>
      <span>{t("common:back")}</span>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M15 6l-6 6 6 6" />
      </svg>
    </button>
  );
}

export function FeaturePage({ title, description, hideTitle, backTo, hideBack, children }: FeaturePageProps) {
  useDocumentTitle(title);

  return (
    <main className="kt-scope kt-page">
      {hideTitle ? (
        <>
          <h1 className="kt-sr-only">{title}</h1>
          {!hideBack && <div className="kt-page__bar kt-page__bar--solo"><BackButton fallback={backTo ?? LANDING_PATHS.home} /></div>}
        </>
      ) : (
        <header className="kt-page__head">
          <div className="kt-page__bar">
            <h1 className="kt-page__title">{title}</h1>
            {!hideBack && <BackButton fallback={backTo ?? LANDING_PATHS.home} />}
          </div>
          {description && <p className="kt-page__desc">{description}</p>}
        </header>
      )}
      {children}
    </main>
  );
}
