import { Link, useParams } from "react-router";
import { useDocumentTitle } from "@shared/hooks/useDocumentTitle";
import { LoadingState } from "@shared/components/LoadingState";
import { RetryState } from "@shared/components/RetryState";
import { BoxIcon, CartIcon, PinIcon, ReceiptIcon, WrenchIcon } from "@shared/components/icons";
import { useAddCartLine } from "@features/booking/cart";
import { DetailTopBar } from "@features/catalog";
import { ProductArtwork } from "@features/catalog/products";
import { LANDING_PATHS } from "@features/landing/routes";
import { formatMoney } from "@shared/utils/formatCurrency";
import { PACKAGE_PATHS } from "../routes/packages.paths";
import { usePackage } from "../hooks/usePackage";
import { usePackageToolInfo } from "../hooks/usePackageToolInfo";
import { useTranslation } from "react-i18next";

export function PackageDetailsPage() {
  const { t } = useTranslation();
  const { packageId } = useParams();
  const packageQuery = usePackage(packageId ?? "");
  const toolInfo = usePackageToolInfo();
  const addToCart = useAddCartLine();
  const item = packageQuery.data;
  useDocumentTitle(item?.name ?? t("catalog:package.details"));

  const lines = (item?.items ?? []).map((line) => ({ line, info: toolInfo.get(line.variantId) }));
  const coverImage = lines.map(({ info }) => info?.image).find(Boolean);
  const priced = lines.length > 0 && lines.every(({ info }) => info?.dailyPrice !== undefined);
  const total = priced ? lines.reduce((sum, { line, info }) => sum + (info?.dailyPrice ?? 0) * line.quantity, 0) : 0;

  return (
    <main className="kt-scope kt-page pd-page">
      <DetailTopBar
        backTo={PACKAGE_PATHS.list}
        crumbs={[
          { label: t("catalog:detail.home"), to: LANDING_PATHS.home },
          { label: t("catalog:detail.packages"), to: PACKAGE_PATHS.list },
          { label: item?.name ?? t("catalog:package.details") },
        ]}
      />

      {packageQuery.isPending && <LoadingState label={t("catalog:package.loading")} />}
      {packageQuery.isError && (
        <RetryState message={t("catalog:package.loadFailed")} onRetry={() => void packageQuery.refetch()} />
      )}

      {item && (
        <>
          <div className="pd-hero">
            <div className="pd-gallery">
              <div className="pd-gallery__main pd-gallery__main--package">
                {coverImage ? (
                  <ProductArtwork name={item.name ?? ""} media={[{ id: "cover", url: coverImage, mediaType: "IMAGE" }]} />
                ) : (
                  <BoxIcon width={120} height={120} aria-hidden="true" />
                )}
              </div>
            </div>

            <div className="pd-info">
              <h1 className="pd-info__title">{item.name}</h1>

              {priced && total > 0 && (
                <div className="pd-price">
                  <strong>{formatMoney(total.toFixed(2))}</strong>
                  <span>{t("catalog:unit.perDay")}</span>
                  <small>{t("catalog:detail.packagePriceHint")}</small>
                </div>
              )}

              {item.description && <p className="pd-info__desc">{item.description}</p>}

              {item.supportsTechnician && (
                <div className="pd-note pd-note--tech">
                  <WrenchIcon width={20} height={20} aria-hidden="true" />
                  <div>
                    <strong>{t("catalog:detail.technician")}</strong>
                    <p>{t("catalog:detail.technicianBody", { fee: item.technicianFee != null ? t("catalog:package.feeAmount", { amount: item.technicianFee }) : t("catalog:package.feeInQuote") })}</p>
                  </div>
                </div>
              )}

              <div className="pd-buybox">
                <div className="pd-buybox__actions">
                  <button
                    className="kt-btn pd-buybox__add"
                    type="button"
                    disabled={!item.id || addToCart.isPending}
                    onClick={() => item.id && addToCart.mutate({ lineType: "CURATED", packageId: item.id })}
                  >
                    <CartIcon width={20} height={20} />
                    {addToCart.isSuccess ? t("catalog:package.added") : t("catalog:package.addToCart")}
                  </button>
                </div>
                {addToCart.isError && <p className="kt-alert" role="alert">{t("catalog:package.addFailed")}</p>}
              </div>

              <ul className="pd-trust">
                <li><PinIcon width={22} height={22} /><div><strong>{t("catalog:detail.trustDelivery")}</strong><span>{t("catalog:detail.trustDeliveryHint")}</span></div></li>
                <li><ReceiptIcon width={22} height={22} /><div><strong>{t("catalog:detail.trustDeposit")}</strong><span>{t("catalog:detail.trustDepositHint")}</span></div></li>
                <li><BoxIcon width={22} height={22} /><div><strong>{t("catalog:detail.trustCheck")}</strong><span>{t("catalog:detail.trustCheckHint")}</span></div></li>
              </ul>
            </div>
          </div>

          <section className="pd-section" aria-labelledby="pd-contents">
            <h2 id="pd-contents" className="pd-section__title">{t("catalog:detail.packageContents")}</h2>
            {lines.length ? (
              <ul className="pd-contents">
                {lines.map(({ line, info }) => (
                  <li key={line.id ?? line.variantId}>
                    <span className="pd-contents__icon"><WrenchIcon width={22} height={22} aria-hidden="true" /></span>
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

        </>
      )}
    </main>
  );
}
