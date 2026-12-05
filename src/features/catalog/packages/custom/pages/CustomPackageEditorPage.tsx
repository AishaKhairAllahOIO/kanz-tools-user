import { useMemo, useState, type FormEvent } from "react";
import { useNavigate, useParams } from "react-router";
import { useTranslation } from "react-i18next";
import { useDocumentTitle } from "@shared/hooks/useDocumentTitle";
import { BackButton } from "@shared/components/FeaturePage";
import { PageSkeleton } from "@shared/components/PageSkeleton";
import { RetryState } from "@shared/components/RetryState";
import { SearchIcon } from "@shared/components/icons";
import { toApiError } from "@shared/api/ErrorClient";
import { toast } from "@shared/hooks/toast.store";
import { formatMoney } from "@shared/utils/formatCurrency";
import { PROFILE_PATHS } from "@features/profile/routes/profile.paths";
import { PACKAGE_PATHS } from "@features/catalog/packages/routes/packages.paths";
import { usePackageToolInfo } from "@features/catalog/packages/hooks/usePackageToolInfo";
import { useCustomPackage, useSaveCustomPackage } from "../hooks/useCustomPackages";
import { VariantThumb } from "../components/VariantThumb";
import type { CustomPackage } from "../types";

const MAX_QTY_FALLBACK = 10;

function EditorForm({ existing }: { existing?: CustomPackage }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const tools = usePackageToolInfo();
  const save = useSaveCustomPackage();
  const [name, setName] = useState(existing?.name ?? "");
  const [description, setDescription] = useState(existing?.description ?? "");
  const [quantities, setQuantities] = useState<Record<string, number>>(
    () => Object.fromEntries((existing?.items ?? []).map((item) => [item.variantId, item.quantity])),
  );
  const [term, setTerm] = useState("");
  const [error, setError] = useState<string | null>(null);
  useDocumentTitle(existing ? t("catalog:custom.editor.editTitle") : t("catalog:custom.editor.newTitle"));

  const options = useMemo(
    () => [...tools.entries()]
      .map(([variantId, info]) => ({ variantId, ...info }))
      .filter((option) => option.name.toLocaleLowerCase().includes(term.trim().toLocaleLowerCase()))
      .sort((a, b) => a.name.localeCompare(b.name, "ar")),
    [tools, term],
  );

  const selected = Object.entries(quantities).filter(([, qty]) => qty > 0);
  const toolsCount = selected.reduce((n, [, qty]) => n + qty, 0);
  const total = selected.reduce((sum, [variantId, qty]) => sum + (tools.get(variantId)?.dailyPrice ?? 0) * qty, 0);

  function setQty(variantId: string, next: number) {
    const cap = tools.get(variantId)?.stock ?? MAX_QTY_FALLBACK;
    const value = Math.max(0, Math.min(next, cap));
    setQuantities((current) => {
      const copy = { ...current };
      if (value === 0) delete copy[variantId];
      else copy[variantId] = value;
      return copy;
    });
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (name.trim().length < 2) return setError(t("catalog:custom.editor.errName"));
    if (selected.length === 0) return setError(t("catalog:custom.editor.errTools"));
    setError(null);
    try {
      await save.mutateAsync({
        existing,
        input: {
          name: name.trim(),
          ...(description.trim() ? { description: description.trim() } : {}),
          items: selected.map(([variantId, quantity]) => ({ variantId, quantity })),
        },
      });
      toast.success(t("catalog:custom.editor.saved"));
      navigate(`${PROFILE_PATHS.account}?tab=packages`, { replace: true });
    } catch (failure) {
      setError(toApiError(failure).message || t("catalog:custom.editor.saveFailed"));
    }
  }

  return (
    <main className="kt-scope kt-page pd-page cp-editor">
      <div className="pd-topbar">
        <h1 className="pd-info__title pd-page__title">{existing ? t("catalog:custom.editor.editTitle") : t("catalog:custom.editor.newTitle")}</h1>
        <BackButton fallback={PACKAGE_PATHS.list} />
      </div>

      <form className="cp-editor__layout" onSubmit={(event) => void submit(event)} noValidate>
        <div className="cp-editor__main">
          <section className="pd-section">
            <h2 className="pd-section__title">{t("catalog:custom.editor.details")}</h2>
            <label className="cp-field">
              <span>{t("catalog:custom.editor.name")}</span>
              <input value={name} onChange={(event) => setName(event.target.value)} maxLength={200} placeholder={t("catalog:custom.editor.namePlaceholder")} />
            </label>
            <label className="cp-field">
              <span>{t("catalog:custom.editor.description")}</span>
              <textarea value={description} onChange={(event) => setDescription(event.target.value)} maxLength={5000} rows={3} />
            </label>
          </section>

          <section className="pd-section">
            <div className="cp-editor__head">
              <div>
                <h2 className="pd-section__title">{t("catalog:custom.editor.tools")}</h2>
                <p className="cp-muted">{t("catalog:custom.editor.toolsHint")}</p>
              </div>
              <label className="cp-search">
                <SearchIcon width={18} height={18} aria-hidden="true" />
                <input value={term} onChange={(event) => setTerm(event.target.value)} placeholder={t("catalog:custom.editor.search")} aria-label={t("catalog:custom.editor.search")} />
              </label>
            </div>

            {options.length === 0 ? (
              <p className="cp-muted">{t("catalog:custom.editor.noTools")}</p>
            ) : (
              <ul className="cp-tools">
                {options.map((option) => {
                  const qty = quantities[option.variantId] ?? 0;
                  const cap = option.stock ?? MAX_QTY_FALLBACK;
                  return (
                    <li key={option.variantId} className={`cp-tool${qty > 0 ? " is-picked" : ""}`}>
                      <VariantThumb url={option.image} />
                      <div className="cp-tool__info">
                        <strong>{option.name}</strong>
                        {option.dailyPrice !== undefined && <span>{formatMoney(String(option.dailyPrice))} {t("catalog:custom.editor.perDay")}</span>}
                        <small>{t("catalog:custom.editor.max", { count: cap })}</small>
                      </div>
                      <div className="cp-qty" role="group" aria-label={t("catalog:custom.editor.qty")}>
                        <button type="button" aria-label={t("catalog:custom.editor.dec")} onClick={() => setQty(option.variantId, qty - 1)} disabled={qty === 0}>−</button>
                        <output>{qty}</output>
                        <button type="button" aria-label={t("catalog:custom.editor.inc")} onClick={() => setQty(option.variantId, qty + 1)} disabled={qty >= cap}>+</button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>

        <aside className="pd-section cp-summary" aria-label={t("catalog:custom.editor.summary")}>
          <h2 className="pd-section__title">{t("catalog:custom.editor.summary")}</h2>
          {selected.length === 0 ? (
            <p className="cp-muted">{t("catalog:custom.editor.summaryEmpty")}</p>
          ) : (
            <ul className="cp-summary__list">
              {selected.map(([variantId, qty]) => (
                <li key={variantId}>
                  <span>{tools.get(variantId)?.name ?? "—"}</span>
                  <b>×{qty}</b>
                </li>
              ))}
            </ul>
          )}
          <dl className="cp-summary__rows">
            <div><dt>{t("catalog:custom.editor.toolsCount")}</dt><dd>{toolsCount}</dd></div>
            {total > 0 && <div className="cp-summary__total"><dt>{t("catalog:custom.editor.total")}</dt><dd>{formatMoney(String(total))}</dd></div>}
          </dl>
          {error && <p className="kt-alert" role="alert">{error}</p>}
          <button type="submit" className="kt-btn kt-btn--block" disabled={save.isPending}>{save.isPending ? t("catalog:custom.editor.saving") : t("catalog:custom.editor.save")}</button>
        </aside>
      </form>
    </main>
  );
}

export function CustomPackageEditorPage() {
  const { t } = useTranslation();
  const { packageId } = useParams();
  const existing = useCustomPackage(packageId ?? "");

  if (packageId && existing.isPending) return <main className="kt-scope kt-page"><PageSkeleton label={t("catalog:custom.editor.loading")} shape="editor" /></main>;
  if (packageId && existing.isError) {
    return (
      <main className="kt-scope kt-page">
        <RetryState message={t("catalog:custom.editor.notFound")} onRetry={() => void existing.refetch()} />
      </main>
    );
  }
  return <EditorForm key={existing.data?.id ?? "new"} existing={packageId ? existing.data : undefined} />;
}
