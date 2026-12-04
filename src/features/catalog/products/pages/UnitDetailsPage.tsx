import { useState } from "react";
import { Link, useParams } from "react-router";
import { useMediaSrc } from "@shared/hooks/useMediaSrc";
import { useDocumentTitle } from "@shared/hooks/useDocumentTitle";
import { PageSkeleton } from "@shared/components/PageSkeleton";
import { StatePanel } from "@shared/components/StatePanel";
import { BoxIcon, CartIcon, PinIcon, ReceiptIcon } from "@shared/components/icons";
import { getCartPeriod, useAddCartLine, useCartPeriodStore } from "@features/booking/cart";
import { DetailTopBar } from "@features/catalog";
import { LANDING_PATHS } from "@features/landing/routes";
import { UnitReviews } from "@features/reviews";
import { formatDate } from "@shared/utils/formatDate";
import { formatMoney } from "@shared/utils/formatCurrency";
import { PRODUCT_PATHS } from "../routes/products.paths";
import { ProductArtwork } from "../components/ProductArtwork";
import { conditionLabel, dailyPrice } from "../utils/unitCard";
import { useCatalogUnit } from "../hooks/useCatalogUnit";
import { useTranslation } from "react-i18next";

function MediaThumb({ url }: { url?: string }) {
  const src = useMediaSrc(url);
  return src ? <img src={src} alt="" loading="lazy" /> : null;
}

export function UnitDetailsPage() {
  const { t } = useTranslation();
  const { unitId } = useParams();
  const unitQuery = useCatalogUnit(unitId ?? "");
  const addToCart = useAddCartLine();
  const [shot, setShot] = useState(0);
  const unit = unitQuery.data;
  useDocumentTitle(unit?.title ?? t("catalog:unit.details"));
  useCartPeriodStore((state) => state.end); // re-render when the rental period changes
  const period = getCartPeriod();
  const available = unit?.operationalStatus ? unit.operationalStatus === "ACTIVE" : true;
  const price = unit ? dailyPrice(unit) : undefined;
  const product = unit?.product;
  const specifications = Object.entries(unit?.variant?.specifications ?? {});
  const images = (unit?.media ?? []).filter((item) => item.mediaType === "IMAGE" && item.url);
  const condition = conditionLabel(unit?.conditionGrade);
  const statusLabel = available ? t("catalog:unit.available") : t("catalog:unit.unavailable");

  return (
    <main className="kt-scope kt-page pd-page">
      <DetailTopBar
        backTo={PRODUCT_PATHS.list}
        crumbs={[
          { label: t("catalog:detail.home"), to: LANDING_PATHS.home },
          { label: t("catalog:detail.products"), to: PRODUCT_PATHS.list },
          ...(product?.category ? [{ label: product.category.name, to: `${PRODUCT_PATHS.list}?category=${product.category.slug}` }] : []),
          { label: unit?.title ?? t("catalog:unit.details") },
        ]}
      />

      {unitQuery.isPending && <PageSkeleton label={t("catalog:unit.loading")} count={2} />}

      {unitQuery.isError && (
        <StatePanel
          variant="error"
          title={t("catalog:unit.loadFailed")}
          description={t("catalog:unit.loadFailedHint")}
          actions={(
            <>
              <button className="kt-btn" type="button" onClick={() => void unitQuery.refetch()}>{t("catalog:unit.retry")}</button>
              <Link className="kt-btn kt-btn--outline" to={PRODUCT_PATHS.list}>{t("catalog:unit.backToProducts")}</Link>
            </>
          )}
        />
      )}

      {unit && (
        <>
          <div className="pd-hero">
            <div className="pd-gallery">
              <div className="pd-gallery__main">
                <ProductArtwork name={unit.variant?.name ?? unit.title ?? ""} media={images[shot] ? [images[shot]] : unit.media} />
              </div>
              {images.length > 1 && (
                <ul className="pd-gallery__thumbs">
                  {images.map((image, index) => (
                    <li key={image.id ?? image.url}>
                      <button type="button" className={index === shot ? "is-active" : ""} aria-label={`${index + 1}`} aria-pressed={index === shot} onClick={() => setShot(index)}>
                        <MediaThumb url={image.url} />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="pd-info">
              <h1 className="pd-info__title">{unit.title ?? product?.name}</h1>
              {product?.name && unit.title && unit.title !== product.name && <p className="pd-info__sub">{product.name}</p>}

              {price && (
                <div className="pd-price">
                  <strong>{formatMoney(price)}</strong>
                  <span>{t("catalog:unit.perDay")}</span>
                </div>
              )}

              {(unit.description ?? product?.description) && <p className="pd-info__desc">{unit.description ?? product?.description}</p>}

              <div className="pd-buybox">
                <div className="pd-buybox__period">
                  <span>{t("catalog:detail.period")}</span>
                  <strong>{formatDate(period.start)} {t("catalog:detail.periodTo")} {formatDate(period.end)}</strong>
                  <small>{t("catalog:detail.periodHint")}</small>
                </div>
                <div className="pd-buybox__actions">
                  <button
                    className="kt-btn pd-buybox__add"
                    type="button"
                    disabled={!unit.id || !available || addToCart.isPending}
                    onClick={() => unit.id && addToCart.mutate({ lineType: "CUSTOM", items: [{ unitId: unit.id }] })}
                  >
                    <CartIcon width={20} height={20} />
                    {addToCart.isPending ? t("catalog:unit.adding") : t("catalog:unit.addToCart")}
                  </button>
                </div>
                {!available && <p className="kt-alert" role="status">{statusLabel}</p>}
                {addToCart.isSuccess && <p className="kt-alert kt-alert--success" role="status">{t("catalog:unit.added")}</p>}
                {addToCart.isError && <p className="kt-alert" role="alert">{t("catalog:unit.addFailed")}</p>}
              </div>

              <ul className="pd-trust">
                <li><PinIcon width={22} height={22} /><div><strong>{t("catalog:detail.trustDelivery")}</strong><span>{t("catalog:detail.trustDeliveryHint")}</span></div></li>
                <li><ReceiptIcon width={22} height={22} /><div><strong>{t("catalog:detail.trustDeposit")}</strong><span>{t("catalog:detail.trustDepositHint")}</span></div></li>
                <li><BoxIcon width={22} height={22} /><div><strong>{t("catalog:detail.trustCheck")}</strong><span>{t("catalog:detail.trustCheckHint")}</span></div></li>
              </ul>
            </div>
          </div>

          <div className="pd-lower">
            <section className="pd-section" aria-labelledby="pd-details">
              <h2 id="pd-details" className="pd-section__title">{t("catalog:detail.detailsTitle")}</h2>
              <dl className="pd-facts">
                {product?.category && <div><dt>{t("catalog:detail.category")}</dt><dd>{product.category.name}</dd></div>}
                {condition && <div><dt>{t("catalog:detail.condition")}</dt><dd>{condition}</dd></div>}
                {product?.brand && <div><dt>{t("catalog:detail.brand")}</dt><dd>{product.brand}</dd></div>}
                {unit.providerDisplayName && <div><dt>{t("catalog:detail.owner")}</dt><dd>{unit.providerDisplayName}</dd></div>}
                {specifications.map(([label, value]) => (
                  <div key={label}><dt>{label}</dt><dd>{String(value)}</dd></div>
                ))}
              </dl>
            </section>
            {product?.safetyInformation && (
              <section className="pd-section" aria-labelledby="pd-safety">
                <h2 id="pd-safety" className="pd-section__title">{t("catalog:detail.safety")}</h2>
                <p className="pd-note">{product.safetyInformation}</p>
              </section>
            )}
          </div>

          {unit.id && <UnitReviews unitId={unit.id} />}

        </>
      )}
    </main>
  );
}
