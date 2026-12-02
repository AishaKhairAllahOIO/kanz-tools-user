import { Link, useParams } from "react-router";
import { FeaturePage } from "../../../../shared/components/FeaturePage";
import { formatRentalPrice } from "../../../../shared/utils/formatCurrency";
import { PRODUCT_PATHS } from "../../.routes/products.paths";
import { useVariantUnits } from "../hooks/useVariantUnits";
import { ProductArtwork } from "../../components/ProductArtwork";

export function VariantUnitsPage() {
  const { variantId } = useParams();
  const unitsQuery = useVariantUnits(variantId ?? "");
  const units = unitsQuery.data ?? [];

  return (
    <FeaturePage
      title={units[0]?.variant?.name ?? "الوحدات المتاحة"}
      description="اختر الوحدة المناسبة، ثم أضفها إلى سلتك."
      backTo={PRODUCT_PATHS.list}
      backLabel="المنتجات"
      breadcrumbs={[{ label: "الرئيسية", to: "/" }, { label: "المنتجات", to: PRODUCT_PATHS.list }]}
    >
      {unitsQuery.isPending && (
        <div className="product-catalog-grid" role="status" aria-label="جارٍ تحميل الوحدات">
          {Array.from({ length: 3 }, (_, index) => <div className="product-card-skeleton" key={index} aria-hidden="true" />)}
        </div>
      )}
      {unitsQuery.isError && (
        <div className="feature-error-row" role="alert">
          <p>تعذر تحميل الوحدات المتاحة.</p>
          <button className="feature-button-secondary" type="button" onClick={() => void unitsQuery.refetch()}>
            حاول مرة أخرى
          </button>
        </div>
      )}
      {!unitsQuery.isPending && !unitsQuery.isError && units.length === 0 && (
        <section className="feature-card product-empty-state">
          <h2>لا توجد وحدات متاحة حاليًا</h2>
          <p>جرّب مواصفات أخرى أو ارجع إلى قائمة المنتجات.</p>
          <Link className="feature-button-secondary" to={PRODUCT_PATHS.list}>العودة للمنتجات</Link>
        </section>
      )}
      <div className="product-catalog-grid">
        {units.map((unit) => (
          <article className="product-card unit-card" key={unit.id}>
            <ProductArtwork
              name={unit.variant?.name ?? unit.title ?? ""}
              media={unit.media}
              className="unit-card-art"
            />
            <div className="product-card-content">
              <span className="feature-status">{unit.conditionGrade === "EXCELLENT" ? "حالة ممتازة" : unit.conditionGrade === "GOOD" ? "حالة جيدة" : "حالة مقبولة"}</span>
              <h2>{unit.title ?? unit.variant?.name ?? "وحدة للإيجار"}</h2>
              <p>{unit.description}</p>
              <dl className="unit-price-list">
                {unit.rentalPrices?.map((price) => (
                  <div key={price.periodUnit}>
                    <dt>{price.periodUnit === "DAY" ? "لليوم" : "للساعة"}</dt>
                    <dd>{formatRentalPrice(price.amount, price.periodUnit)}</dd>
                  </div>
                ))}
              </dl>
              <div className="feature-actions">
                <Link className="feature-button" to={PRODUCT_PATHS.unitDetails.replace(":unitId", unit.id ?? "")}>
                  عرض الوحدة
                </Link>
              </div>
            </div>
          </article>
        ))}
      </div>
    </FeaturePage>
  );
}
