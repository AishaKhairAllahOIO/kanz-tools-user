import { Link, useParams } from "react-router";
import { FeaturePage } from "../../../../shared/components/FeaturePage";
import { PageSkeleton } from "../../../../shared/components/PageSkeleton";
import { StatePanel } from "../../../../shared/components/StatePanel";
import { CART_PATHS } from "../../../booking/cart/.routes/cart.paths";
import { useAddCartLine } from "../../../booking/cart/hooks/useAddCartLine";
import { formatMoney } from "../../../../shared/utils/formatCurrency";
import { PRODUCT_PATHS } from "../../.routes/products.paths";
import { ProductArtwork } from "../../components/ProductArtwork";
import { conditionLabel, dailyPrice } from "../../lib/unitCard";
import { useCatalogUnit } from "../hooks/useCatalogUnit";

export function UnitDetailsPage() {
  const { unitId } = useParams();
  const unitQuery = useCatalogUnit(unitId ?? "");
  const addToCart = useAddCartLine();
  const unit = unitQuery.data;
  const available = unit?.operationalStatus ? unit.operationalStatus === "ACTIVE" : true;
  const price = unit ? dailyPrice(unit) : undefined;
  const product = unit?.product;
  const specifications = Object.entries(unit?.variant?.specifications ?? {});

  return (
    <FeaturePage
      title={unit?.title ?? "تفاصيل المنتج"}
      description={product?.name}
    >
      {unitQuery.isPending && <PageSkeleton label="جارٍ تحميل المنتج" count={2} />}

      {unitQuery.isError && (
        <StatePanel
          variant="error"
          title="تعذر تحميل هذا المنتج"
          description="قد يكون غير متاح حاليًا أو حدثت مشكلة في الاتصال."
          actions={(
            <>
              <button className="kt-btn" type="button" onClick={() => void unitQuery.refetch()}>حاول مرة أخرى</button>
              <Link className="kt-btn kt-btn--outline" to={PRODUCT_PATHS.list}>العودة للمنتجات</Link>
            </>
          )}
        />
      )}

      {unit && (
        <div className="catalog-detail">
          <div className="catalog-detail__stack">
            <div className="catalog-gallery">
              <ProductArtwork name={unit.variant?.name ?? unit.title ?? ""} media={unit.media} />
              {conditionLabel(unit.conditionGrade) && <span className="kt-tag">{conditionLabel(unit.conditionGrade)}</span>}
            </div>

            <section className="kt-panel">
              <h2 className="kt-panel__title">عن المنتج</h2>
              <p className="kt-panel__text">{unit.description ?? product?.description ?? "لا يوجد وصف لهذا المنتج."}</p>
              {specifications.length > 0 && (
                <dl className="variant-specs">
                  {specifications.map(([label, value]) => (
                    <div key={label}>
                      <dt>{label}</dt>
                      <dd>{String(value)}</dd>
                    </div>
                  ))}
                </dl>
              )}
              {product?.safetyInformation && (
                <div className="catalog-note">
                  <h3>إرشادات السلامة</h3>
                  <p>{product.safetyInformation}</p>
                </div>
              )}
            </section>
          </div>

          <aside className="kt-panel" aria-label="تفاصيل الإيجار">
            <span className={available ? "kt-tag kt-tag--success" : "kt-tag kt-tag--warning"}>
              {available ? "متاح للإيجار" : "غير متاح حاليًا"}
            </span>

            {price && (
              <div className="catalog-price">
                <strong>{formatMoney(price)}</strong>
                <span>لكل يوم</span>
              </div>
            )}

            <dl className="catalog-meta">
              {unit.providerDisplayName && <div><dt>المؤجّر</dt><dd>{unit.providerDisplayName}</dd></div>}
              {product?.category && <div><dt>الفئة</dt><dd>{product.category.name}</dd></div>}
              {product?.brand && <div><dt>العلامة التجارية</dt><dd>{product.brand}</dd></div>}
            </dl>

            <div className="catalog-actions">
              <button
                className="kt-btn kt-btn--block"
                type="button"
                disabled={!unit.id || !available || addToCart.isPending}
                onClick={() => unit.id && addToCart.mutate({ lineType: "CUSTOM", items: [{ unitId: unit.id }] })}
              >
                {addToCart.isPending ? "جارٍ الإضافة..." : "أضف إلى السلة"}
              </button>
              <Link className="kt-btn kt-btn--outline kt-btn--block" to={CART_PATHS.cart}>عرض السلة</Link>
            </div>

            {addToCart.isSuccess && <p className="kt-alert kt-alert--success" role="status">أُضيف المنتج إلى سلتك.</p>}
            {addToCart.isError && <p className="kt-alert" role="alert">تعذرت إضافة المنتج إلى السلة. حاول مرة أخرى.</p>}

            <div className="catalog-note">
              <h3>قبل الحجز</h3>
              <p>تحدد مدة الإيجار وعنوان التوصيل في خطوة الحجز، ويُتحقق من التوفر قبل التأكيد. إضافة المنتج للسلة تتطلب تسجيل الدخول.</p>
            </div>
          </aside>
        </div>
      )}
    </FeaturePage>
  );
}
