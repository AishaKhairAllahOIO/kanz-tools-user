import { Link, useParams } from "react-router";
import { useDocumentTitle } from "@shared/hooks/useDocumentTitle";
import { PageSkeleton } from "@shared/components/PageSkeleton";
import { RetryState } from "@shared/components/RetryState";
import { BoxIcon, CartIcon, WrenchIcon } from "@shared/components/icons";
import { useAddCartLine } from "@features/booking/cart";
import { BackButton } from "@shared/components/FeaturePage";
import { useMediaSrc } from "@shared/hooks/useMediaSrc";
import toolFallback from "@assets/images/catalog/tool-fallback.webp";
import { ImageGallery } from "@features/catalog/components/ImageGallery";
import { formatMoney } from "@shared/utils/formatCurrency";
import { customPackageEditPath } from "../custom/routes/custom.paths";
import { PACKAGE_PATHS } from "../routes/packages.paths";
import { usePackage } from "../hooks/usePackage";

/** Photo of a tool inside the package; falls back to a generic tool photo so rows are never empty. */
function ContentThumb({ image }: { image?: string }) {
  const src = useMediaSrc(image);
  return (
    <span className="pd-contents__icon">
      <img src={src || (image ? undefined : toolFallback)} alt="" loading="lazy" decoding="async" draggable={false} />
    </span>
  );
}
import { usePackageToolInfo } from "../hooks/usePackageToolInfo";
import { useTranslation } from "react-i18next";

export function PackageDetailsPage({ custom = false }: { custom?: boolean } = {}) {
  const { t } = useTranslation();
  const { packageId } = useParams();
  const packageQuery = usePackage(packageId ?? "", custom);
  const toolInfo = usePackageToolInfo();
  const addToCart = useAddCartLine();
  const item = packageQuery.data;
  useDocumentTitle(item?.name ?? t("catalog:package.details"));

  const lines = (item?.items ?? []).map((line) => ({ line, info: toolInfo.get(line.variantId) }));
  const galleryImages = [...new Set(lines.flatMap(({ info }) => info?.images ?? []))].slice(0, 8).map((url, index) => ({ id: `${index}:${url}`, url }));
  const priced = lines.length > 0 && lines.every(({ info }) => info?.dailyPrice !== undefined);
  const total = priced ? lines.reduce((sum, { line, info }) => sum + (info?.dailyPrice ?? 0) * line.quantity, 0) : 0;

  return (
    <main className="kt-scope kt-page pd-page">
      <div className="pd-topbar">
        {item && <h1 className="pd-info__title pd-page__title">{item.name}</h1>}
        <BackButton fallback={custom ? "/account?tab=packages" : PACKAGE_PATHS.list} />
      </div>

      {packageQuery.isPending && <PageSkeleton label={t("catalog:package.loading")} shape="details" />}
      {packageQuery.isError && (
        <RetryState message={t("catalog:package.loadFailed")} onRetry={() => void packageQuery.refetch()} />
      )}

      {item && (
        <>
          <ImageGallery
            name={item.name ?? ""}
            images={galleryImages}
            fallback={<div className="pd-gallery__empty"><BoxIcon width={120} height={120} aria-hidden="true" /></div>}
          />

          <div className="pd-body">
            <div className="pd-body__main">
              {item.description && (
                <section className="pd-section" aria-labelledby="pd-package-details">
                  <h2 id="pd-package-details" className="pd-section__title">{t("catalog:detail.packageDetails")}</h2>
                  <dl className="pd-facts">
                    <div><dt>{t("catalog:detail.description")}</dt><dd>{item.description}</dd></div>
                  </dl>
                </section>
              )}

              {item.supportsTechnician && (
                <div className="pd-note pd-note--tech">
                  <WrenchIcon width={20} height={20} aria-hidden="true" />
                  <div>
                    <strong>{t("catalog:detail.technician")}</strong>
                    <p>{t("catalog:detail.technicianBody", { fee: item.technicianFee != null ? t("catalog:package.feeAmount", { amount: item.technicianFee }) : t("catalog:package.feeInQuote") })}</p>
                  </div>
                </div>
              )}

              <section className="pd-section" aria-labelledby="pd-contents">
            <h2 id="pd-contents" className="pd-section__title">{t("catalog:detail.packageContents")}</h2>
            {lines.length ? (
              <ul className="pd-contents">
                {lines.map(({ line, info }) => (
                  <li key={line.id ?? line.variantId}>
                    <ContentThumb image={info?.image} />
                    <div className="pd-contents__name">
                      <strong>{info?.name || t("catalog:unit.details")}</strong>
                      <span>{t("catalog:detail.qty", { count: line.quantity })}</span>
                    </div>
                    {info?.dailyPrice !== undefined && <span className="pd-contents__price">{t("catalog:detail.toolPrice", { price: formatMoney(info.dailyPrice.toFixed(2)) })}</span>}
                  </li>
                ))}
              </ul>
            ) : (
              <div className="pd-empty">
                <p>{t("catalog:package.noTools")}</p>
                <Link className="kt-btn kt-btn--outline" to={PACKAGE_PATHS.list}>{t("catalog:package.backToPackages")}</Link>
              </div>
            )}
              </section>
            </div>

            <aside className="pd-body__side">
              <section className="pd-section pd-side-card" aria-labelledby="pd-price-title">
                <h2 id="pd-price-title" className="pd-section__title">{t("catalog:detail.priceTitle")}</h2>
              {priced && total > 0 && (
                <div className="pd-price">
                  <strong>{formatMoney(total.toFixed(2))}</strong>
                  <span>{t("catalog:unit.perDay")}</span>
                  <small>{t("catalog:detail.packagePriceHint")}</small>
                </div>
              )}

              <div className="pd-buybox">
                <div className="pd-buybox__actions">
                  <button
                    className="kt-btn pd-buybox__add"
                    type="button"
                    disabled={!item.id || addToCart.isPending}
                    onClick={() => item.id && addToCart.mutate({ lineType: "CURATED", packageId: item.id, ...(custom ? { customPackage: true } : {}) })}
                  >
                    <CartIcon width={20} height={20} />
                    {addToCart.isSuccess ? t("catalog:package.added") : t("catalog:package.addToCart")}
                  </button>
                  {custom && item.id && <Link className="kt-btn kt-btn--outline" to={customPackageEditPath(item.id)}>{t("catalog:custom.panel.edit")}</Link>}
                </div>
                {addToCart.isError && <p className="kt-alert" role="alert">{t("catalog:package.addFailed")}</p>}
              </div>
              </section>
            </aside>
          </div>

        </>
      )}
    </main>
  );
}
