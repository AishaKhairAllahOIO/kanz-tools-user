import { Link, useParams } from "react-router";
import { FeaturePage } from "../../../../shared/components/FeaturePage";
import { PageSkeleton } from "../../../../shared/components/PageSkeleton";
import { StatePanel } from "../../../../shared/components/StatePanel";
import { useAddToCartAndOpen } from "../../../booking/cart/hooks/useAddToCartAndOpen";
import { ProductCard } from "../../../landing/components/shared/ProductCard";
import { PRODUCT_PATHS } from "../../.routes/products.paths";
import { unitToCard } from "../../lib/unitCard";
import { useVariantUnits } from "../hooks/useVariantUnits";

export function VariantUnitsPage() {
  const { variantId } = useParams();
  const unitsQuery = useVariantUnits(variantId ?? "");
  const cart = useAddToCartAndOpen();
  const units = unitsQuery.data ?? [];
  const first = units[0];

  return (
    <FeaturePage
      title={first?.variant?.name ?? "الوحدات المتاحة"}
      description="اختر الوحدة المناسبة ثم أضفها إلى سلتك."
    >
      {unitsQuery.isPending && <PageSkeleton label="جارٍ تحميل الوحدات" layout="grid" count={3} />}

      {unitsQuery.isError && (
        <StatePanel
          variant="error"
          title="تعذر تحميل الوحدات المتاحة"
          description="تحقق من اتصالك ثم حاول مرة أخرى."
          actions={<button className="kt-btn" type="button" onClick={() => void unitsQuery.refetch()}>حاول مرة أخرى</button>}
        />
      )}

      {unitsQuery.isSuccess && units.length === 0 && (
        <StatePanel
          variant="empty"
          title="لا توجد وحدات متاحة حاليًا"
          description="جرّب مواصفات أخرى أو ارجع إلى قائمة المنتجات."
          actions={<Link className="kt-btn kt-btn--outline" to={PRODUCT_PATHS.list}>العودة للمنتجات</Link>}
        />
      )}

      {units.length > 0 && (
        <div className="catalog-grid">
          {units.map((unit) => (
            <ProductCard
              key={unit.id}
              variant="tool"
              card={{
                ...unitToCard(unit),
                busy: cart.isPending,
                onAdd: () => {
                  if (unit.id) void cart.add({ lineType: "CUSTOM", items: [{ unitId: unit.id }] });
                },
              }}
            />
          ))}
        </div>
      )}
    </FeaturePage>
  );
}
