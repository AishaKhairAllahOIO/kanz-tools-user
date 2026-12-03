import { Link, useParams } from "react-router";
import { FeaturePage } from "../../../../shared/components/FeaturePage";
import { PageSkeleton } from "../../../../shared/components/PageSkeleton";
import { StatePanel } from "../../../../shared/components/StatePanel";
import { PRODUCT_PATHS } from "../../.routes/products.paths";
import { ProductArtwork } from "../../components/ProductArtwork";
import { useProduct } from "../hooks/useProduct";

export function ProductDetailsPage() {
  const { productId } = useParams();
  const productQuery = useProduct(productId ?? "");
  const product = productQuery.data;

  return (
    <FeaturePage
      title={product?.name ?? "تفاصيل المنتج"}
      description={product?.description ?? undefined}
    >
      {productQuery.isPending && <PageSkeleton label="جارٍ تحميل المنتج" count={2} />}

      {productQuery.isError && (
        <StatePanel
          variant="error"
          title="تعذر تحميل هذا المنتج"
          description="قد يكون غير متاح حاليًا أو حدثت مشكلة في الاتصال."
          actions={(
            <>
              <button className="kt-btn" type="button" onClick={() => void productQuery.refetch()}>حاول مرة أخرى</button>
              <Link className="kt-btn kt-btn--outline" to={PRODUCT_PATHS.list}>العودة للمنتجات</Link>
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
              <h2 className="kt-panel__title">عن المنتج</h2>
              <p className="kt-panel__text">{product.description ?? "اختر المواصفات المناسبة ثم قارن الوحدات المتاحة."}</p>
              {product.safetyInformation && (
                <div className="catalog-note">
                  <h3>إرشادات السلامة</h3>
                  <p>{product.safetyInformation}</p>
                </div>
              )}
            </section>
          </div>

          <section className="kt-panel" aria-labelledby="variants-title">
            <h2 className="kt-panel__title" id="variants-title">المواصفات المتاحة</h2>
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
                    <Link className="kt-btn" to={PRODUCT_PATHS.variantUnits.replace(":variantId", variant.id)}>
                      عرض الوحدات المتاحة
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <StatePanel
                variant="empty"
                title="لا توجد مواصفات متاحة حاليًا"
                description="جرّب منتجًا آخر من القائمة."
                actions={<Link className="kt-btn kt-btn--outline" to={PRODUCT_PATHS.list}>تصفح المنتجات</Link>}
              />
            )}
          </section>
        </>
      )}
    </FeaturePage>
  );
}
