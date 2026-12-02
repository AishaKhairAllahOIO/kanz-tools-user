import { Link, useParams } from "react-router";
import { FeaturePage } from "../../../../shared/components/FeaturePage";
import { PRODUCT_PATHS } from "../../.routes/products.paths";
import { useProduct } from "../hooks/useProduct";
import { ProductArtwork } from "../../components/ProductArtwork";

export function ProductDetailsPage() {
  const { productId } = useParams();
  const productQuery = useProduct(productId ?? "");
  const product = productQuery.data;

  return (
    <FeaturePage
      title={product?.name ?? "تفاصيل المنتج"}
      description={product?.description ?? "معلومات المنتج والمقاسات المتاحة."}
      backTo={PRODUCT_PATHS.list}
      backLabel="المنتجات"
      breadcrumbs={[{ label: "الرئيسية", to: "/" }, { label: "المنتجات", to: PRODUCT_PATHS.list }]}
    >
      {productQuery.isPending && <div className="product-detail-skeleton" role="status">جارٍ تحميل تفاصيل المنتج...</div>}
      {productQuery.isError && (
        <div className="feature-error-row" role="alert">
          <p>تعذر تحميل المنتج المطلوب.</p>
          <button className="feature-button-secondary" type="button" onClick={() => void productQuery.refetch()}>
            حاول مرة أخرى
          </button>
        </div>
      )}
      {product && (
        <div className="product-detail-layout">
          <section className="feature-card product-overview">
            <ProductArtwork name={product.name} media={product.media} className="product-detail-art" />
            <div className="product-overview-copy">
              <span className="feature-status">أداة للإيجار</span>
              <h2>{product.name}</h2>
              <p>{product.description ?? "اختر المواصفات ثم قارن الوحدات المتاحة."}</p>
              {product.safetyInformation && (
                <div className="product-safety-note">
                  <h3>إرشادات السلامة</h3>
                  <p>{product.safetyInformation}</p>
                </div>
              )}
            </div>
          </section>
          <section className="feature-card product-variants">
            <h2>المقاسات والمواصفات</h2>
            {product.variants?.length ? (
              <ul className="product-variant-list">
                {product.variants.map((variant) => (
                  <li className="product-variant-card" key={variant.id}>
                    <div className="product-variant-copy">
                      <strong>{variant.name}</strong>
                      {variant.specifications && (
                        <dl className="product-specifications">
                          {Object.entries(variant.specifications).map(([label, value]) => (
                            <div key={label}>
                              <dt>{label}</dt>
                              <dd>{String(value)}</dd>
                            </div>
                          ))}
                        </dl>
                      )}
                    </div>
                    <Link
                      className="feature-button"
                      to={PRODUCT_PATHS.variantUnits.replace(":variantId", variant.id)}
                    >
                      اختر هذه المواصفات
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="product-empty-state">
                <p>لا توجد مقاسات متاحة حاليًا.</p>
                <Link className="feature-button-secondary" to={PRODUCT_PATHS.list}>تصفح منتجات أخرى</Link>
              </div>
            )}
          </section>
        </div>
      )}
    </FeaturePage>
  );
}
