import { useState } from "react";
import { Link } from "react-router";
import { LazyConfirmDialog } from "../../../../shared/ui/LazyConfirmDialog";
import { FeaturePage } from "../../../../shared/components/FeaturePage";
import { PageSkeleton } from "../../../../shared/components/PageSkeleton";
import { StatePanel } from "../../../../shared/components/StatePanel";
import { CartIcon, TrashIcon } from "../../../../shared/components/icons";
import { formatDate } from "../../../../shared/utils/formatDate";
import { formatMoney } from "../../../../shared/utils/formatCurrency";
import { PACKAGE_PATHS } from "../../../core/packages/.routes/packages.paths";
import { ProductArtwork } from "../../../products/components/ProductArtwork";
import { PRODUCT_PATHS } from "../../../products/.routes/products.paths";
import { CHECKOUT_PATHS } from "../../checkout/.routes/checkout.paths";
import { cartEstimate, itemDailyPrice, itemEstimate, rentalDays } from "../lib/cartTotals";
import { useCart } from "../hooks/useCart";
import { useRemoveCartItem } from "../hooks/useRemoveCartItem";
import { TechnicianPanel } from "../components/TechnicianPanel";

export function CartPage() {
  const cartQuery = useCart();
  const removeItem = useRemoveCartItem();
  // Removal always goes through a confirmation; `pending` holds what is about to be removed.
  const [pending, setPending] = useState<{ ids: string[]; label: string } | null>(null);
  const confirmRemove = () => {
    pending?.ids.forEach((id) => removeItem.mutate(id));
    setPending(null);
  };
  const lines = (cartQuery.data?.lines ?? []).filter((line) => line.items?.length);
  const allItems = lines.flatMap((line) => line.items ?? []);
  const technicianFee = cartQuery.data?.technicianRequested ? cartQuery.data.technicianFee : null;
  const estimate = cartEstimate(allItems, technicianFee);
  // One rental period for the whole cart (the app keeps every line on the same dates).
  const starts = allItems.flatMap((item) => (item.startAt ? [item.startAt] : []));
  const ends = allItems.flatMap((item) => (item.endAt ? [item.endAt] : []));
  const periodStart = starts.length ? starts.reduce((a, b) => (a < b ? a : b)) : undefined;
  const periodEnd = ends.length ? ends.reduce((a, b) => (a > b ? a : b)) : undefined;
  const firstItemStart = allItems.find((item) => item.startAt)?.startAt;

  return (
    <FeaturePage
      title="سلة الإيجار"
      description="راجع أدواتك قبل اختيار موعد التوصيل."
    >
      {cartQuery.isPending && <PageSkeleton label="جارٍ تحميل السلة" count={2} />}

      {cartQuery.isError && (
        <StatePanel
          variant="error"
          title="تعذر تحميل السلة"
          description="تحقق من اتصالك بالإنترنت ثم حاول مرة أخرى."
          actions={<button className="kt-btn" type="button" onClick={() => void cartQuery.refetch()}>حاول مرة أخرى</button>}
        />
      )}

      {cartQuery.isSuccess && lines.length === 0 && (
        <StatePanel
          variant="empty"
          icon={<CartIcon />}
          title="سلتك فارغة"
          description="أضف أداة أو باقة لتبدأ الحجز."
          actions={(
            <>
              <Link className="kt-btn" to={PRODUCT_PATHS.list}>تصفح المنتجات</Link>
              <Link className="kt-btn kt-btn--outline" to={PACKAGE_PATHS.list}>عرض الباقات</Link>
            </>
          )}
        />
      )}

      {lines.length > 0 && (
        <div className="cart-layout">
          <div className="cart-lines">
            {lines.map((line, index) => {
              const items = line.items ?? [];
              const isPackage = line.lineType === "CURATED";
              return (
                <section className="kt-panel" key={line.id ?? index} aria-label={line.package?.name ?? "أدوات مختارة"}>
                  <header className="cart-line__head">
                    <div className="cart-line__title">
                      <span className="kt-tag">{isPackage ? "باقة" : "أدوات مختارة"}</span>
                      <h2 className="kt-panel__title">{line.package?.name ?? "طلب أدوات مخصص"}</h2>
                    </div>
                    {isPackage && (
                      <button
                        className="kt-btn kt-btn--danger"
                        type="button"
                        disabled={removeItem.isPending}
                        onClick={() => setPending({ ids: items.flatMap((item) => (item.id ? [item.id] : [])), label: line.package?.name ?? "الباقة" })}
                      >
                        إزالة الباقة
                      </button>
                    )}
                  </header>

                  <ul className="cart-items">
                    {items.map((item) => {
                      const name = item.unit?.title ?? item.unit?.variant?.name ?? "وحدة للإيجار";
                      const daily = itemDailyPrice(item);
                      const total = itemEstimate(item);
                      return (
                        <li className="cart-item" key={item.id ?? item.unitId}>
                          <ProductArtwork name={item.unit?.variant?.name ?? name} media={item.unit?.media} className="cart-item__art" />
                          <div className="cart-item__body">
                            <strong className="cart-item__name">{name}</strong>
                            {daily && (
                              <span className="cart-item__meta">{formatMoney(daily)} لليوم × {rentalDays(item)} يوم</span>
                            )}
                          </div>
                          <div className="cart-item__side">
                            {total !== undefined && <span className="cart-item__total">{formatMoney(total)}</span>}
                            {!isPackage && item.id && (
                              <button
                                className="cart-remove"
                                type="button"
                                disabled={removeItem.isPending}
                                onClick={() => item.id && setPending({ ids: [item.id], label: name })}
                                aria-label={`إزالة ${name}`}
                              >
                                <TrashIcon /> إزالة
                              </button>
                            )}
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </section>
              );
            })}
            {cartQuery.data && <TechnicianPanel cart={cartQuery.data} firstItemStart={firstItemStart} />}
          </div>

          <aside className="kt-panel cart-summary" aria-label="ملخص السلة">
            <h2 className="kt-panel__title">ملخص السلة</h2>
            <dl className="cart-summary__rows">
              <div><dt>عدد الأدوات</dt><dd>{allItems.length}</dd></div>
              <div><dt>عدد الطلبات</dt><dd>{lines.length}</dd></div>
              {periodStart && periodEnd && (
                <div className="cart-summary__period">
                  <dt>مدة الإيجار</dt>
                  <dd>من {formatDate(periodStart)} إلى {formatDate(periodEnd)}</dd>
                </div>
              )}
              {technicianFee && <div><dt>فني للتركيب</dt><dd>{formatMoney(technicianFee)}</dd></div>}
              <div className="cart-summary__total">
                <dt>الإجمالي التقديري</dt>
                <dd>{estimate === undefined ? "—" : formatMoney(estimate)}</dd>
              </div>
            </dl>
            <p className="kt-panel__text">يظهر السعر النهائي بعد اختيار العنوان والمدة والتحقق من التوفر.</p>
            <Link className="kt-btn kt-btn--block" to={CHECKOUT_PATHS.checkout}>إتمام الحجز</Link>
            <Link className="kt-btn kt-btn--outline kt-btn--block" to={PRODUCT_PATHS.list}>متابعة التصفح</Link>
          </aside>
        </div>
      )}
      <LazyConfirmDialog
        open={pending !== null}
        tone="danger"
        title="إزالة من السلة؟"
        description={pending ? `سيتم إزالة «${pending.label}» من سلتك.` : undefined}
        confirmLabel="نعم، أزل"
        onConfirm={confirmRemove}
        onCancel={() => setPending(null)}
      />
    </FeaturePage>
  );
}
