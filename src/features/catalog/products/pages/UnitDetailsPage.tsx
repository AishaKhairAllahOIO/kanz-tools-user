import { Link, useParams } from "react-router";
import { useDocumentTitle } from "@shared/hooks/useDocumentTitle";
import { PageSkeleton } from "@shared/components/PageSkeleton";
import { StatePanel } from "@shared/components/StatePanel";
import { CartIcon } from "@shared/components/icons";
import { useAddCartLine } from "@features/booking/cart";
import { useOwnUnitIds, useOwnUnitPhotos } from "@features/provider";
import { PRIVATE_MEDIA_PREFIX } from "@shared/hooks/useMediaSrc";
import toolFallback from "@assets/images/catalog/tool-fallback.webp";
import { BackButton } from "@shared/components/FeaturePage";
import { UnitReviews } from "@features/reviews";
import { formatMoney } from "@shared/utils/formatCurrency";
import { PRODUCT_PATHS } from "../routes/products.paths";
import { ImageGallery } from "@features/catalog/components/ImageGallery";
import { conditionLabel, dailyPrice } from "../utils/unitCard";
import { useCatalogUnit } from "../hooks/useCatalogUnit";
import { useTranslation } from "react-i18next";

export function UnitDetailsPage() {
  const { t } = useTranslation();
  const { unitId } = useParams();
  const unitQuery = useCatalogUnit(unitId ?? "");
  const addToCart = useAddCartLine();
  const isOwn = useOwnUnitIds();
  const unit = unitQuery.data;
  useDocumentTitle(unit?.title ?? t("catalog:unit.details"));
  const available = unit?.operationalStatus ? unit.operationalStatus === "ACTIVE" : true;
  const price = unit ? dailyPrice(unit) : undefined;
  const product = unit?.product;
  const specifications = Object.entries(unit?.variant?.specifications ?? {});
  const catalogImages = (unit?.media ?? []).filter((item) => item.mediaType === "IMAGE" && item.url);
  // The catalogue may return no photo for a provider-owned unit; the owner's own endpoints still have it.
  const ownPhotoIds = useOwnUnitPhotos(unit?.id, Boolean(unit) && catalogImages.length === 0);
  const images = catalogImages.length > 0
    ? catalogImages
    : ownPhotoIds.map((id) => ({ id, url: `${PRIVATE_MEDIA_PREFIX}${id}`, mediaType: "IMAGE" as const }));
  const description = unit?.description ?? product?.description;
  const condition = conditionLabel(unit?.conditionGrade);
  const statusLabel = available ? t("catalog:unit.available") : t("catalog:unit.unavailable");

  return (
    <main className="kt-scope kt-page pd-page">
      <div className="pd-topbar">
        {unit && (
          <div className="pd-page__head">
            <h1 className="pd-info__title">{unit.title ?? product?.name}</h1>
            {product?.name && unit.title && unit.title !== product.name && <p className="pd-info__sub">{product.name}</p>}
          </div>
        )}
        <BackButton fallback={PRODUCT_PATHS.list} />
      </div>

      {unitQuery.isPending && <PageSkeleton label={t("catalog:unit.loading")} shape="details" />}

      {unitQuery.isError && (
        <StatePanel
          variant="error"
          level={1}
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
          <ImageGallery
            name={unit.variant?.name ?? unit.title ?? ""}
            images={images.map((image, index) => ({ id: image.id ?? `${index}`, url: image.url ?? "" }))}
            fallback={<div className="product-artwork"><img src={toolFallback} alt={unit.variant?.name ?? unit.title ?? ""} decoding="async" /></div>}
          />

          <div className="pd-body">
            <div className="pd-body__main">
              <section className="pd-section" aria-labelledby="pd-details">
                <h2 id="pd-details" className="pd-section__title">{t("catalog:detail.detailsTitle")}</h2>
                <dl className="pd-facts">
                  {description && <div><dt>{t("catalog:detail.description")}</dt><dd>{description}</dd></div>}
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

              {unit.id && <UnitReviews unitId={unit.id} />}
            </div>

            <aside className="pd-body__side">
              <section className="pd-section pd-side-card" aria-labelledby="pd-price-title">
                <h2 id="pd-price-title" className="pd-section__title">{t("catalog:detail.priceTitle")}</h2>
              {price && (
                <div className="pd-price">
                  <strong>{formatMoney(price)}</strong>
                  <span>{t("catalog:unit.perDay")}</span>
                </div>
              )}

              <div className="pd-buybox">
                  <div className="pd-buybox__actions">
                  <button
                    className="kt-btn pd-buybox__add"
                    type="button"
                    disabled={!unit.id || !available || addToCart.isPending || isOwn(unit.id)}
                    onClick={() => unit.id && addToCart.mutate({ lineType: "CUSTOM", items: [{ unitId: unit.id }] })}
                  >
                    <CartIcon width={20} height={20} />
                    {isOwn(unit.id) ? t("catalog:card.own") : addToCart.isPending ? t("catalog:unit.adding") : t("catalog:unit.addToCart")}
                  </button>
                </div>
                {!available && <p className="kt-alert" role="status">{statusLabel}</p>}
                {isOwn(unit.id) && <p className="kt-alert" role="note">{t("catalog:unit.own")}</p>}
                {addToCart.isSuccess && <p className="kt-alert kt-alert--success" role="status">{t("catalog:unit.added")}</p>}
                {addToCart.isError && <p className="kt-alert" role="alert">{t("catalog:unit.addFailed")}</p>}
              </div>
              </section>
            </aside>
          </div>

        </>
      )}
    </main>
  );
}
