import { Link, useParams } from "react-router";
import { FeaturePage } from "../../../../shared/components/FeaturePage";
import { formatRentalPrice } from "../../../../shared/utils/formatCurrency";
import { CART_PATHS } from "../../../booking/cart/.routes/cart.paths";
import { useAddCartLine } from "../../../booking/cart/hooks/useAddCartLine";
import { useCatalogUnit } from "../hooks/useCatalogUnit";
import { PRODUCT_PATHS } from "../../.routes/products.paths";
import { ProductArtwork } from "../../components/ProductArtwork";

export function UnitDetailsPage() {
  const { unitId } = useParams();
  const unitQuery = useCatalogUnit(unitId ?? "");
  const addToCart = useAddCartLine();
  const unit = unitQuery.data;
  const unitIdValue = unit?.id;

  return (
    <FeaturePage
      title={unit?.title ?? "تفاصيل الوحدة"}
      description={unit?.description ?? "تفاصيل المؤجّر والسعر اليومي."}
      backTo={unit?.variant?.id
        ? PRODUCT_PATHS.variantUnits.replace(":variantId", unit.variant.id)
        : PRODUCT_PATHS.list}
      backLabel="الوحدات المتاحة"
      breadcrumbs={[
        { label: "الرئيسية", to: "/" },
        { label: "المنتجات", to: PRODUCT_PATHS.list },
        ...(unit?.variant?.id
          ? [{
              label: "الوحدات المتاحة",
              to: PRODUCT_PATHS.variantUnits.replace(":variantId", unit.variant.id),
            }]
          : []),
      ]}
    >
      {unitQuery.isPending && <div className="product-detail-skeleton" role="status">جارٍ تحميل الوحدة...</div>}
      {unitQuery.isError && (
        <div className="feature-error-row" role="alert">
          <p>تعذر تحميل هذه الوحدة.</p>
          <button className="feature-button-secondary" type="button" onClick={() => void unitQuery.refetch()}>
            حاول مرة أخرى
          </button>
        </div>
      )}
      {unit && (
        <div className="product-detail-layout">
          <section className="feature-card unit-detail-card">
            <ProductArtwork
              name={unit.variant?.name ?? unit.title ?? ""}
              media={unit.media}
              className="product-detail-art"
            />
            <div className="product-overview-copy">
              <span className="feature-status">{unit.conditionGrade === "EXCELLENT" ? "حالة ممتازة" : unit.conditionGrade === "GOOD" ? "حالة جيدة" : "حالة مقبولة"}</span>
              <h2>{unit.title ?? unit.variant?.name}</h2>
              <p>{unit.description}</p>
              <p className="unit-provider">المؤجّر: {unit.providerDisplayName ?? "مزود موثوق"}</p>
              <dl className="unit-price-list unit-price-list-detail">
                {unit.rentalPrices?.map((price) => (
                  <div key={price.periodUnit}>
                    <dt>{price.periodUnit === "DAY" ? "لليوم" : "للساعة"}</dt>
                    <dd>{formatRentalPrice(price.amount, price.periodUnit)}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className="feature-actions">
              <button
                className="feature-button"
                type="button"
                disabled={!unitIdValue || addToCart.isPending}
                onClick={() => unitIdValue && addToCart.mutate({
                  lineType: "CUSTOM",
                  items: [{ unitId: unitIdValue }],
                })}
              >
                {addToCart.isSuccess ? "أضيفت إلى السلة" : "أضف إلى السلة"}
              </button>
              <Link className="feature-button-secondary" to={CART_PATHS.cart}>عرض السلة</Link>
            </div>
            {addToCart.isError && <p className="feature-error" role="alert">تعذرت إضافة الوحدة إلى السلة.</p>}
          </section>
          <section className="feature-card unit-booking-note">
            <h2>قبل الحجز</h2>
            <p>حدد مدة الإيجار وعنوان التوصيل في خطوة الدفع. سيتم التحقق من التوفر قبل تأكيد الطلب.</p>
            <p className={unit.operationalStatus === "ACTIVE" ? "unit-availability is-available" : "unit-availability"}>
              {unit.operationalStatus === "ACTIVE" ? "متاحة للإيجار" : "غير متاحة حاليًا"}
            </p>
          </section>
        </div>
      )}
    </FeaturePage>
  );
}
