import { Link } from "react-router";
import { FeaturePage } from "../../../../shared/components/FeaturePage";
import { formatRentalPrice } from "../../../../shared/utils/formatCurrency";
import { CHECKOUT_PATHS } from "../../checkout/.routes/checkout.paths";
import { useCart } from "../hooks/useCart";
import { useRemoveCartItem } from "../hooks/useRemoveCartItem";
import { PRODUCT_PATHS } from "../../../products/.routes/products.paths";
import { ProductArtwork } from "../../../products/components/ProductArtwork";

export function CartPage() {
  const cartQuery = useCart();
  const removeItem = useRemoveCartItem();
  const lines = cartQuery.data?.lines ?? [];
  const itemCount = lines.reduce((total, line) => total + (line.items?.length ?? 0), 0);

  return (
    <FeaturePage title="سلة الإيجار" description="راجع الأدوات والباقة قبل اختيار موعد التوصيل." backTo={PRODUCT_PATHS.list} backLabel="متابعة التسوق">
      {cartQuery.isPending && <div className="product-detail-skeleton" role="status">جارٍ تحميل السلة...</div>}
      {cartQuery.isError && (
        <div className="feature-error-row" role="alert">
          <p>تعذر تحميل السلة.</p>
          <button className="feature-button-secondary" type="button" onClick={() => void cartQuery.refetch()}>
            حاول مرة أخرى
          </button>
        </div>
      )}
      {!cartQuery.isPending && !cartQuery.isError && lines.length === 0 && (
        <section className="feature-card">
          <h2>سلتك فارغة</h2>
          <p>أضف وحدة أو باقة لتبدأ الحجز.</p>
          <div className="feature-actions">
            <Link className="feature-button" to={PRODUCT_PATHS.list}>تصفح المنتجات</Link>
          </div>
        </section>
      )}
      {lines.length > 0 && (
        <div className="cart-layout">
          <div className="cart-lines">
            {lines.map((line, index) => (
              <article
                className="feature-card cart-line-card"
                key={line.id ?? line.package?.id ?? line.items?.map((item) => item.unitId).join("-") ?? index}
              >
                <header className="cart-line-heading">
                  <div>
                    <p className="feature-status">{line.lineType === "CURATED" ? "باقة" : "أدوات مختارة"}</p>
                    <h2>{line.package?.name ?? "طلب أدوات مخصص"}</h2>
                  </div>
                  <button
                    className="feature-button-secondary cart-remove-button"
                    type="button"
                    disabled={!line.items?.length || line.items.some((item) => !item.id) || removeItem.isPending}
                    onClick={() => line.items?.forEach((item) => item.id && removeItem.mutate(item.id))}
                  >
                    إزالة
                  </button>
                </header>
                <div className="cart-line-items">
                  {line.items?.map((item) => {
                    const itemName = item.unit?.title ?? item.unit?.variant?.name ?? "وحدة للإيجار";
                    return (
                      <div className="cart-item-row" key={item.unitId}>
                        <ProductArtwork
                          name={item.unit?.variant?.name ?? itemName}
                          media={item.unit?.media}
                          className="cart-item-art"
                        />
                        <div className="cart-item-info">
                          <strong>{itemName}</strong>
                          {item.unit?.rentalPrices?.map((price) => (
                            <span key={price.periodUnit}>
                              {formatRentalPrice(price.amount, price.periodUnit)}
                            </span>
                          ))}
                        </div>
                        <span>وحدة محددة</span>
                      </div>
                    );
                  })}
                </div>
              </article>
            ))}
          </div>
          <aside className="feature-card feature-cart-summary" aria-label="ملخص السلة">
            <p className="feature-status">ملخص السلة</p>
            <h2>جاهز للحجز؟</h2>
            <dl className="cart-summary-count">
              <div><dt>عدد الوحدات</dt><dd>{itemCount}</dd></div>
              <div><dt>الاختيارات</dt><dd>{lines.length}</dd></div>
            </dl>
            <p>يظهر السعر النهائي بعد اختيار العنوان والمدة والتحقق من التوفر.</p>
            <Link className="feature-button" to={CHECKOUT_PATHS.checkout}>اختيار موعد الحجز</Link>
          </aside>
        </div>
      )}
      {removeItem.isError && (
        <p className="feature-error" role="alert">تعذر تحديث السلة. حاول مرة أخرى.</p>
      )}
    </FeaturePage>
  );
}
