import { Link } from "react-router";
import { FeaturePage } from "../../../../shared/components/FeaturePage";
import { CART_PATHS } from "../../../booking/cart/.routes/cart.paths";
import { useAddCartLine } from "../../../booking/cart/hooks/useAddCartLine";
import { usePackages } from "../hooks/usePackages";
import { PACKAGE_PATHS } from "../.routes/packages.paths";
import { PRODUCT_PATHS } from "../../../products/.routes/products.paths";
import { LoadingState } from "../../../../shared/components/LoadingState";
import { RetryState } from "../../../../shared/components/RetryState";

export function PackagesPage() {
  const packagesQuery = usePackages();
  const addToCart = useAddCartLine();
  const packages = packagesQuery.data ?? [];

  return (
    <FeaturePage title="الباقات" description="معدات مختارة لتبدأ مشروعك دون البحث عن كل أداة على حدة.">
      {packagesQuery.isPending && <LoadingState label="جارٍ تحميل الباقات..." />}
      {packagesQuery.isError && (
        <RetryState message="تعذر تحميل الباقات." onRetry={() => void packagesQuery.refetch()} />
      )}
      {!packagesQuery.isPending && !packagesQuery.isError && packages.length === 0 && (
        <section className="feature-card product-empty-state">
          <h2>لا توجد باقات متاحة حاليًا</h2>
          <p>تصفح الأدوات واختر ما تحتاجه لإضافته إلى السلة.</p>
          <Link className="feature-button" to={PRODUCT_PATHS.list}>تصفح المنتجات</Link>
        </section>
      )}
      <div className="feature-grid">
        {packages.map((item) => (
          <article className="feature-card" key={item.id}>
            <p className="feature-status">{item.items?.length ?? 0} أدوات</p>
            <h2>{item.name}</h2>
            <p>{item.description}</p>
            {item.supportsTechnician && <p>يتوفر فني للمساعدة في التركيب.</p>}
            <div className="feature-actions">
              <Link className="feature-button-secondary" to={PACKAGE_PATHS.details.replace(":packageId", item.id ?? "")}>
                تفاصيل الباقة
              </Link>
              <button
                className="feature-button"
                type="button"
                disabled={!item.id || addToCart.isPending}
                onClick={() => item.id && addToCart.mutate({ lineType: "CURATED", packageId: item.id })}
              >
                {addToCart.isSuccess ? "أضيفت للسلة" : "أضف للسلة"}
              </button>
            </div>
          </article>
        ))}
      </div>
      {addToCart.isError && <p className="feature-error" role="alert">تعذرت إضافة الباقة إلى السلة.</p>}
      <div className="feature-actions"><Link className="feature-button-secondary" to={CART_PATHS.cart}>عرض السلة</Link></div>
    </FeaturePage>
  );
}
