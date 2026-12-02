import { useMemo, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router";
import { FeaturePage } from "../../../../shared/components/FeaturePage";
import { formatMoney } from "../../../../shared/utils/formatCurrency";
import { useAddresses } from "../../../profile/hooks/useAddresses";
import { PROFILE_PATHS } from "../../../profile/.routes/profile.paths";
import { useCart } from "../../cart/hooks/useCart";
import { useUpdateCartItem } from "../../cart/hooks/useUpdateCartItem";
import { useCheckAvailability } from "../../availability/hooks/useCheckAvailability";
import type { PaymentMethod } from "../../../orders/types/order.types";
import { ORDER_PATHS } from "../../../orders/.routes/orders.paths";
import { useCreateCheckoutQuote } from "../hooks/useCreateCheckoutQuote";
import { useConfirmCheckoutOrder } from "../hooks/useConfirmCheckoutOrder";
import { CHECKOUT_PATHS } from "../.routes/checkout.paths";
import { CART_PATHS } from "../../cart/.routes/cart.paths";
import { PRODUCT_PATHS } from "../../../products/.routes/products.paths";
import { ProductArtwork } from "../../../products/components/ProductArtwork";
import { createIdempotencyKey } from "../../../../shared/api/axiosClient";

function getDefaultDateTime(daysFromNow: number) {
  const date = new Date();
  date.setDate(date.getDate() + daysFromNow);
  date.setHours(9, 0, 0, 0);
  const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return localDate.toISOString().slice(0, 16);
}

export function CheckoutPage() {
  const navigate = useNavigate();
  const cartQuery = useCart();
  const addressesQuery = useAddresses();
  const checkAvailability = useCheckAvailability();
  const updateCartItem = useUpdateCartItem();
  const createQuote = useCreateCheckoutQuote();
  const confirmOrder = useConfirmCheckoutOrder();
  const [startAt, setStartAt] = useState(getDefaultDateTime(1));
  const [endAt, setEndAt] = useState(getDefaultDateTime(3));
  const [addressId, setAddressId] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("CASH");
  const [errorMessage, setErrorMessage] = useState("");
  const [idempotencyKey, setIdempotencyKey] = useState("");
  const cart = cartQuery.data;
  const addresses = addressesQuery.data ?? [];
  const selectedAddressId = addressId || addresses.find((address) => address.isDefault)?.id || addresses[0]?.id || "";
  const lines = useMemo(() => cart?.lines ?? [], [cart?.lines]);
  const cartItems = useMemo(
    () => lines.flatMap((line) => line.items ?? []),
    [lines],
  );
  const itemCount = cartItems.length;
  const unitIds = useMemo(() => cartItems.map((item) => item.unitId), [cartItems]);
  const quote = createQuote.data;
  const loading = checkAvailability.isPending || updateCartItem.isPending || createQuote.isPending || confirmOrder.isPending;

  function resetQuote() {
    createQuote.reset();
    setIdempotencyKey("");
  }

  async function handleRequestQuote(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");
    if (!cartItems.length) {
      setErrorMessage("أضف أدوات إلى السلة قبل متابعة الحجز.");
      return;
    }
    if (!selectedAddressId) {
      setErrorMessage("أضف عنوان توصيل أولًا.");
      return;
    }
    if (new Date(endAt) <= new Date(startAt)) {
      setErrorMessage("وقت الإرجاع يجب أن يكون بعد وقت الاستلام.");
      return;
    }
    try {
      setIdempotencyKey("");
      const availability = await checkAvailability.mutateAsync({
        startAt: new Date(startAt).toISOString(),
        endAt: new Date(endAt).toISOString(),
        unitIds,
      });
      if (availability.available === false) {
        setErrorMessage("بعض الأدوات غير متاحة في الفترة المحددة. عدّل المدة أو السلة.");
        return;
      }
      await Promise.all(cartItems.map((item) => {
        if (!item.id) throw new Error("تعذر تحديث عنصر في السلة؛ أعد تحميل السلة.");
        return updateCartItem.mutateAsync({
          itemId: item.id,
          payload: {
            startAt: new Date(startAt).toISOString(),
            endAt: new Date(endAt).toISOString(),
            addressId: selectedAddressId,
          },
        });
      }));
      await createQuote.mutateAsync();
      setIdempotencyKey(createIdempotencyKey());
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "تعذر إنشاء عرض السعر.");
    }
  }

  async function handleConfirmOrder() {
    if (!quote?.id) {
      setErrorMessage("أنشئ عرض سعر جديدًا قبل تأكيد الطلب.");
      return;
    }
    setErrorMessage("");
    try {
      const order = await confirmOrder.mutateAsync({
        quoteId: quote.id,
        payload: { paymentMethod },
        idempotencyKey: idempotencyKey || createIdempotencyKey(),
      });
      if (!order.orderId) {
        setErrorMessage("تم تأكيد الطلب لكن لم يصل رقم الطلب من الخدمة.");
        return;
      }
      navigate(CHECKOUT_PATHS.success.replace(":orderId", order.orderId), { replace: true });
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "تعذر تأكيد الطلب.");
    }
  }

  if (cartQuery.isPending || addressesQuery.isPending) {
    return <FeaturePage title="إتمام الحجز"><div className="product-detail-skeleton" role="status">جارٍ تجهيز بيانات الحجز...</div></FeaturePage>;
  }

  if (cartQuery.isError || addressesQuery.isError) {
    return (
      <FeaturePage title="إتمام الحجز" backTo={CART_PATHS.cart} backLabel="العودة للسلة">
        {cartQuery.isError && (
          <div className="feature-error-row" role="alert">
            <p>تعذر تحميل السلة.</p>
            <button className="feature-button-secondary" type="button" onClick={() => void cartQuery.refetch()}>
              حاول مرة أخرى
            </button>
          </div>
        )}
        {addressesQuery.isError && (
          <div className="feature-error-row" role="alert">
            <p>تعذر تحميل العناوين.</p>
            <button className="feature-button-secondary" type="button" onClick={() => void addressesQuery.refetch()}>
              حاول مرة أخرى
            </button>
          </div>
        )}
      </FeaturePage>
    );
  }

  return (
    <FeaturePage title="إتمام الحجز" description="اختر موعد الإيجار وعنوان التوصيل وطريقة الدفع." backTo={CART_PATHS.cart} backLabel="العودة للسلة">
      {lines.length === 0 && (
        <section className="feature-card">
          <h2>لا توجد أدوات للحجز</h2>
          <p>أضف أدوات إلى السلة ثم ارجع لإكمال الطلب.</p>
          <Link className="feature-button" to={PRODUCT_PATHS.list}>تصفح المنتجات</Link>
        </section>
      )}
      {lines.length > 0 && (
        <div className="feature-grid checkout-grid">
          <form className="feature-card feature-form" onSubmit={handleRequestQuote}>
            <h2>تفاصيل التوصيل</h2>
            {addresses.length > 0 ? (
              <label className="feature-field">
                عنوان التوصيل
                <select value={selectedAddressId} onChange={(event) => { setAddressId(event.target.value); resetQuote(); }} required>
                  {addresses.map((address) => (
                    <option key={address.id} value={address.id}>
                      {address.label} — {address.city}، {address.area}، {address.street}
                    </option>
                  ))}
                </select>
              </label>
            ) : (
              <div>
                <p>أضف عنوانًا قبل متابعة الحجز.</p>
                <Link className="feature-button-secondary" to={PROFILE_PATHS.addresses}>إدارة العناوين</Link>
              </div>
            )}
            <label className="feature-field">
              موعد الاستلام
              <input type="datetime-local" value={startAt} onChange={(event) => { setStartAt(event.target.value); resetQuote(); }} required />
            </label>
            <label className="feature-field">
              موعد الإرجاع
              <input type="datetime-local" value={endAt} onChange={(event) => { setEndAt(event.target.value); resetQuote(); }} required />
            </label>
            <label className="feature-field">
              طريقة الدفع
              <select value={paymentMethod} onChange={(event) => { setPaymentMethod(event.target.value as PaymentMethod); setIdempotencyKey(""); }}>
                <option value="CASH">الدفع عند الاستلام</option>
                <option value="ONLINE_MOCK">الدفع الإلكتروني التجريبي</option>
              </select>
            </label>
            <button className="feature-button" type="submit" disabled={loading || addresses.length === 0}>
              {checkAvailability.isPending ? "نتحقق من التوفر..." : "تحقق من التوفر واحسب السعر"}
            </button>
          </form>

          <aside className="feature-card checkout-summary" aria-label="ملخص الحجز">
            <div className="checkout-summary-heading">
              <div>
                <p className="feature-status">ملخص الحجز</p>
                <h2>الأدوات المختارة</h2>
                <p className="checkout-item-count">عدد الوحدات: {itemCount}</p>
              </div>
              <Link className="feature-button-secondary" to={CART_PATHS.cart}>تعديل السلة</Link>
            </div>
            <ul className="checkout-item-list">
              {lines.map((line, index) => (
                <li className="checkout-line" key={line.id ?? line.package?.id ?? line.items?.map((item) => item.unitId).join("-") ?? index}>
                  {line.package?.name && <h3>{line.package.name}</h3>}
                  {line.items?.map((item) => {
                    const name = item.unit?.title ?? item.unit?.variant?.name ?? "وحدة للإيجار";
                    return (
                      <div className="checkout-item" key={item.unitId}>
                        <ProductArtwork
                          name={item.unit?.variant?.name ?? name}
                          media={item.unit?.media}
                          className="checkout-item-art"
                        />
                        <div>
                          <strong>{name}</strong>
                          <span>وحدة محددة</span>
                        </div>
                      </div>
                    );
                  })}
                </li>
              ))}
            </ul>
            {quote ? (
              <>
                <dl className="feature-price-list">
                  <div><dt>الإيجار</dt><dd>{formatMoney(quote.rentalTotal)}</dd></div>
                  <div><dt>التوصيل</dt><dd>{formatMoney(quote.deliveryFee)}</dd></div>
                  <div><dt>التأمين</dt><dd>{formatMoney(quote.insuranceTotal)}</dd></div>
                  <div><dt>الفني</dt><dd>{formatMoney(quote.technician.fee)}</dd></div>
                  <div className="feature-price-total"><dt>الإجمالي</dt><dd>{formatMoney(quote.totalAmount)}</dd></div>
                </dl>
                <button className="feature-button" type="button" disabled={loading} onClick={handleConfirmOrder}>
                  {confirmOrder.isPending ? "جارٍ تأكيد الطلب..." : "تأكيد الطلب"}
                </button>
              </>
            ) : (
              <p className="checkout-quote-hint">تحقق من التوفر ليظهر سعر الإيجار والتوصيل والتأمين قبل التأكيد.</p>
            )}
          </aside>
        </div>
      )}
      {errorMessage && <p className="feature-error" role="alert">{errorMessage}</p>}
      {(checkAvailability.isError || updateCartItem.isError || createQuote.isError || confirmOrder.isError) && !errorMessage && (
        <p className="feature-error" role="alert">تعذرت متابعة الحجز. تحقق من البيانات وحاول مرة أخرى.</p>
      )}
      <div className="feature-actions"><Link className="feature-button-secondary" to={ORDER_PATHS.list}>طلباتي</Link></div>
    </FeaturePage>
  );
}
