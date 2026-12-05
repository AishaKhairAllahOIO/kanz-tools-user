import { Link, useParams } from "react-router";
import { FeaturePage } from "@shared/components/FeaturePage";
import { PageSkeleton } from "@shared/components/PageSkeleton";
import { StatePanel } from "@shared/components/StatePanel";
import { PRODUCT_PATHS } from "../routes/products.paths";
import { ProductArtwork } from "../components/ProductArtwork";
import { useProduct } from "../hooks/useProduct";
import { useTranslation } from "react-i18next";

export function ProductDetailsPage() {
  const { t } = useTranslation();
  const { productId } = useParams();
  const productQuery = useProduct(productId ?? "");
  const product = productQuery.data;

  return (
    <FeaturePage
      title={product?.name ?? t("catalog:product.details")}
      description={product?.description ?? undefined}
    >
      {productQuery.isPending && <PageSkeleton label={t("catalog:product.loading")} shape="details" />}

      {productQuery.isError && (
        <StatePanel
          variant="error"
          title={t("catalog:product.loadFailed")}
          description={t("catalog:product.loadFailedHint")}
          actions={(
            <>
              <button className="kt-btn" type="button" onClick={() => void productQuery.refetch()}>{t("catalog:product.retry")}</button>
              <Link className="kt-btn kt-btn--outline" to={PRODUCT_PATHS.list}>{t("catalog:product.backToProducts")}</Link>
            </>
          )}
        />
      )}

      {product && (
        <>
          <div className="catalog-detail">
            <div className="catalog-gallery">
              <ProductArtwork name={product.name} media={product.media} />
            </div>
            <section className="kt-panel">
              <h2 className="kt-panel__title">{t("catalog:product.about")}</h2>
              <p className="kt-panel__text">{product.description ?? t("catalog:product.defaultDescription")}</p>
              {product.safetyInformation && (
                <div className="catalog-note">
                  <h3>{t("catalog:product.safety")}</h3>
                  <p>{product.safetyInformation}</p>
                </div>
              )}
            </section>
          </div>

          <section className="kt-panel" aria-labelledby="variants-title">
            <h2 className="kt-panel__title" id="variants-title">{t("catalog:product.specs")}</h2>
            {product.variants?.length ? (
              <ul className="variant-list">
                {product.variants.map((variant) => (
                  <li className="variant-card" key={variant.id}>
                    <div className="variant-card__copy">
                      <strong>{variant.name}</strong>
                      {variant.specifications && (
                        <dl className="variant-specs">
                          {Object.entries(variant.specifications).map(([label, value]) => (
                            <div key={label}>
                              <dt>{label}</dt>
                              <dd>{String(value)}</dd>
                            </div>
                          ))}
                        </dl>
                      )}
                    </div>
                    <Link className="kt-btn" to={PRODUCT_PATHS.variantUnits.replace(":variantId", variant.id)}>{t("catalog:product.viewUnits")}</Link>
                  </li>
                ))}
              </ul>
            ) : (
              <StatePanel
                variant="empty"
                title={t("catalog:product.noSpecsTitle")}
                description={t("catalog:product.noSpecsHint")}
                actions={<Link className="kt-btn kt-btn--outline" to={PRODUCT_PATHS.list}>{t("catalog:product.browse")}</Link>}
              />
            )}
          </section>
        </>
      )}
    </FeaturePage>
  );
}
