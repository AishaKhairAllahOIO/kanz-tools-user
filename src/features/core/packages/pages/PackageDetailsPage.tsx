import { Link, useParams } from "react-router";
import { FeaturePage } from "../../../../shared/components/FeaturePage";
import { CART_PATHS } from "../../../booking/cart/.routes/cart.paths";
import { useAddCartLine } from "../../../booking/cart/hooks/useAddCartLine";
import { PACKAGE_PATHS } from "../.routes/packages.paths";
import { usePackage } from "../hooks/usePackage";
import { LoadingState } from "../../../../shared/components/LoadingState";
import { RetryState } from "../../../../shared/components/RetryState";
import { PRODUCT_PATHS } from "../../../products/.routes/products.paths";

export function PackageDetailsPage() {
  const { packageId } = useParams();
  const packageQuery = usePackage(packageId ?? "");
  const addToCart = useAddCartLine();
  const packageItem = packageQuery.data;

  return (
    <FeaturePage
      title={packageItem?.name ?? "تفاصيل الباقة"}
      description={packageItem?.description}
      backTo={PACKAGE_PATHS.list}
      backLabel="الباقات"
      breadcrumbs={[{ label: "الرئيسية", to: "/" }, { label: "الباقات", to: PACKAGE_PATHS.list }]}
    >
      {packageQuery.isPending && <LoadingState label="جارٍ تحميل الباقة..." />}
      {packageQuery.isError && (
        <RetryState message="تعذر تحميل الباقة المطلوبة." onRetry={() => void packageQuery.refetch()} />
      )}
      {packageItem && (
        <section className="feature-card">
          <h2>محتويات الباقة</h2>
          {packageItem.items?.length ? (
            <p>تتضمن الباقة {packageItem.items.length} أنواع من الأدوات، مع تحديد الكميات عند تجهيز الحجز.</p>
          ) : (
            <div className="product-empty-state">
              <p>لا تتضمن هذه الباقة أدوات حاليًا.</p>
              <Link className="feature-button-secondary" to={PRODUCT_PATHS.list}>تصفح المنتجات</Link>
            </div>
          )}
          {packageItem.supportsTechnician && (
            <p>يمكن طلب فني للمساعدة. رسوم الفني: {packageItem.technicianFee ?? "تُحدد ضمن عرض السعر"} ل.س</p>
          )}
          <div className="feature-actions">
            <button
              className="feature-button"
              type="button"
              disabled={!packageItem.id || addToCart.isPending}
              onClick={() => packageItem.id && addToCart.mutate({ lineType: "CURATED", packageId: packageItem.id })}
            >
              {addToCart.isSuccess ? "أضيفت للسلة" : "أضف الباقة إلى السلة"}
            </button>
            <Link className="feature-button-secondary" to={CART_PATHS.cart}>متابعة إلى السلة</Link>
          </div>
          {addToCart.isError && <p className="feature-error" role="alert">تعذرت إضافة الباقة.</p>}
        </section>
      )}
    </FeaturePage>
  );
}
