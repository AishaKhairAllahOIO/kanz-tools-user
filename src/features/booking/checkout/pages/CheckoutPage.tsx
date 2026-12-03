import { useMemo, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router";
import { LazyConfirmDialog } from "../../../../shared/ui/LazyConfirmDialog";
import { FeaturePage } from "../../../../shared/components/FeaturePage";
import { formatMoney } from "../../../../shared/utils/formatCurrency";
import { useAddresses } from "../../../profile/hooks/useAddresses";
import { isServedArea } from "../../../profile/config/serviceAreas";
import { PROFILE_PATHS } from "../../../profile/.routes/profile.paths";
import { cartApi } from "../../cart/api/cart.api";
import { cartKeys } from "../../cart/api/cart.keys";
import type { Cart } from "../../cart/types/cart.types";
import { useCart } from "../../cart/hooks/useCart";
import { useUpdateCartItem } from "../../cart/hooks/useUpdateCartItem";
import type { PaymentMethod } from "../types/checkout.types";
import { useCreateCheckoutQuote } from "../hooks/useCreateCheckoutQuote";
import { useConfirmCheckoutOrder } from "../hooks/useConfirmCheckoutOrder";
import { CART_PATHS } from "../../cart/.routes/cart.paths";
import { PACKAGE_PATHS } from "../../../core/packages/.routes/packages.paths";
import { ProductArtwork } from "../../../products/components/ProductArtwork";
import { toApiError } from "../../../../shared/api/axiosError";
import { describeCheckoutError } from "../lib/checkoutErrors";
import { createIdempotencyKey } from "../../../../shared/api/axiosClient";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "../../../../shared/toast/toast.store";
import { ordersKeys } from "../../../orders/hooks/useOrders";
import { Select } from "../../../../shared/ui/Select";
import { DateTimePicker } from "../../../../shared/ui/DateTimePicker";
import { getCartPeriod, useCartPeriodStore } from "../../cart/lib/cartPeriod.store";

function toLocalInput(iso: string) {
  const date = new Date(iso);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
}

export function CheckoutPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const cartQuery = useCart();
  const addressesQuery = useAddresses();
  const updateCartItem = useUpdateCartItem();
  const createQuote = useCreateCheckoutQuote();
  const confirmOrder = useConfirmCheckoutOrder();
  const setCartPeriod = useCartPeriodStore((state) => state.setPeriod);
  const [startAt, setStartAt] = useState(() => toLocalInput(getCartPeriod().start));
  const [endAt, setEndAt] = useState(() => toLocalInput(getCartPeriod().end));
  const [addressId, setAddressId] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("CASH");
  const [errorMessage, setErrorMessage] = useState("");
  // Where the message is shown: next to the button the user just pressed.
  const [errorScope, setErrorScope] = useState<"quote" | "confirm">("quote");
  const [serverAddressError, setServerAddressError] = useState(false);
  const [idempotencyKey, setIdempotencyKey] = useState("");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const cart = cartQuery.data;
  const addresses = addressesQuery.data ?? [];
  const served = addresses.filter((address) => isServedArea(address.city, address.area));
  const selectedAddressId =
    addressId ||
    (addresses.find((address) => address.isDefault) ?? served[0] ?? addresses[0])?.id ||
    "";
  const selectedAddress = addresses.find((address) => address.id === selectedAddressId);
  // Out-of-zone addresses can never be quoted, so say so under the field instead of failing later.
  const addressOutOfZone = Boolean(selectedAddress && !isServedArea(selectedAddress.city, selectedAddress.area));
  const addressError = addressOutOfZone || serverAddressError
    ? "هذا العنوان خارج مناطق التوصيل. اختر عنوانًا في إحدى مناطق دمشق المتاحة أو عدّل العنوان."
    : "";
  const lines = useMemo(() => cart?.lines ?? [], [cart?.lines]);
  const cartItems = useMemo(
    () => lines.flatMap((line) => line.items ?? []),
    [lines],
  );
  const itemCount = cartItems.length;
  const quote = createQuote.data;
  const loading = updateCartItem.isPending || createQuote.isPending || confirmOrder.isPending;

  function resetQuote() {
    setServerAddressError(false);
    createQuote.reset();
    setIdempotencyKey("");
  }

  async function handleRequestQuote(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");
    setErrorScope("quote");
    setServerAddressError(false);
    if (!cartItems.length) {
      setErrorMessage("أضف أدوات إلى السلة قبل متابعة الحجز.");
      return;
    }
    if (!selectedAddressId) {
      setErrorMessage("أضف عنوان توصيل أولًا.");
      return;
    }
    if (addressOutOfZone) return; // the message is already shown under the address field
    if (new Date(endAt) <= new Date(startAt)) {
      setErrorMessage("وقت الإرجاع يجب أن يكون بعد وقت الاستلام.");
      return;
    }
    try {
      setIdempotencyKey("");
      setCartPeriod(new Date(startAt).toISOString(), new Date(endAt).toISOString());
      // One at a time: items of one cart line share its dates and address, so parallel PATCHes would race.
      for (const item of cartItems) {
        if (!item.id) throw new Error("تعذر تحديث عنصر في السلة؛ أعد تحميل السلة.");
        await updateCartItem.mutateAsync({
          itemId: item.id,
          payload: {
            startAt: new Date(startAt).toISOString(),
            endAt: new Date(endAt).toISOString(),
            addressId: selectedAddressId,
          },
        });
      }
      await createQuote.mutateAsync();
      setIdempotencyKey(createIdempotencyKey());
    } catch (error) {
      const apiError = toApiError(error);
      if (apiError.code === "QUOTE_DELIVERY_UNRESOLVED") {
        setServerAddressError(true);
        return;
      }
      setErrorScope("quote");
      setErrorMessage(describeCheckoutError(error, "تعذر إنشاء عرض السعر").message);
    }
  }

  async function handleConfirmOrder() {
    setErrorScope("confirm");
    if (!quote?.id) {
      setErrorMessage("أنشئ عرض سعر جديدًا قبل تأكيد الطلب.");
      setConfirmOpen(false);
      return;
    }
    if (quote.expiresAt && new Date(quote.expiresAt).getTime() <= Date.now()) {
      resetQuote();
      setErrorScope("quote");
      setErrorMessage(describeCheckoutError("QUOTE_EXPIRED", "").message);
      setConfirmOpen(false);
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
      toast.success("تم استلام طلبك وهو قيد المعالجة");
      // The order is placed: empty the cart (best effort, the order already exists).
      queryClient.setQueryData<Cart>(cartKeys.detail(), (current) => current && { ...current, lines: [] });
      void Promise.allSettled(cartItems.flatMap((item) => (item.id ? [cartApi.removeItem(item.id)] : []))).then(() =>
        queryClient.invalidateQueries({ queryKey: cartKeys.all }),
      );
      void queryClient.invalidateQueries({ queryKey: ["account", "orders"] });
      void queryClient.invalidateQueries({ queryKey: ordersKeys.all });
      navigate(`${PROFILE_PATHS.account}?tab=orders`, { replace: true });
    } catch (error) {
      const info = describeCheckoutError(error, "تعذر تأكيد الطلب");
      if (info.resetQuote) {
        resetQuote();
        setErrorScope("quote"); // the quote is gone, so the message belongs next to "create quote"
      }
      setErrorMessage(info.message);
    } finally {
      setConfirmOpen(false);
    }
  }

  if (cartQuery.isPending || addressesQuery.isPending) {
    return <FeaturePage title="إتمام الحجز"><div className="product-detail-skeleton" role="status">جارٍ تجهيز بيانات الحجز...</div></FeaturePage>;
  }

  if (cartQuery.isError || addressesQuery.isError) {
    return (
      <FeaturePage title="إتمام الحجز">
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
    <FeaturePage title="إتمام الحجز" description="اختر موعد الإيجار وعنوان التوصيل وطريقة الدفع.">
      {lines.length === 0 && (
        <section className="feature-card">
          <h2>لا توجد أدوات للحجز</h2>
          <p>أضف أدوات إلى السلة ثم ارجع لإكمال الطلب.</p>
          <Link className="feature-button" to={PACKAGE_PATHS.list}>تصفح الباقات</Link>
        </section>
      )}
      {lines.length > 0 && (
        <div className="feature-grid checkout-grid">
          <form className="feature-card feature-form" onSubmit={handleRequestQuote}>
            <h2>تفاصيل التوصيل</h2>
            {addresses.length > 0 ? (
              <div className="feature-field">
                <label htmlFor="checkout-address">عنوان التوصيل</label>
                <Select
                  label="عنوان التوصيل"
                  value={selectedAddressId}
                  onChange={(value) => { setAddressId(value); resetQuote(); }}
                  invalid={Boolean(addressError)}
                  describedBy={addressError ? "checkout-address-error" : undefined}
                  options={addresses.map((address) => ({
                    value: address.id,
                    label: `${address.label || (address.addressType === "HOME" ? "المنزل" : address.addressType === "WORK" ? "العمل" : "عنوان")} — ${address.area}`,
                    description: [address.city, address.street].filter(Boolean).join("، ") + (isServedArea(address.city, address.area) ? "" : " (خارج مناطق التوصيل)"),
                  }))}
                />
                {addressError && (
                  <p id="checkout-address-error" className="kt-alert kt-alert--warning checkout-address-error" role="alert">
                    {addressError}{" "}
                    {selectedAddress && (
                      <Link to={PROFILE_PATHS.addressDetails.replace(":addressId", selectedAddress.id)}>تعديل هذا العنوان</Link>
                    )}
                  </p>
                )}
              </div>
            ) : (
              <div>
                <p>أضف عنوانًا قبل متابعة الحجز.</p>
                <Link className="feature-button-secondary" to={PROFILE_PATHS.addresses}>إدارة العناوين</Link>
              </div>
            )}
            <DateTimePicker label="موعد الاستلام" value={startAt} onChange={(value) => { setStartAt(value); resetQuote(); }} />
            <DateTimePicker label="موعد الإرجاع" value={endAt} min={startAt} onChange={(value) => { setEndAt(value); resetQuote(); }} />
            <div className="feature-field">
              <span>طريقة الدفع</span>
              <Select
                label="طريقة الدفع"
                value={paymentMethod}
                onChange={(value) => { setPaymentMethod(value as PaymentMethod); setIdempotencyKey(""); }}
                options={[
                  { value: "CASH", label: "الدفع عند الاستلام" },
                  { value: "ONLINE_MOCK", label: "الدفع الإلكتروني التجريبي" },
                ]}
              />
            </div>
            {errorMessage && errorScope === "quote" && <p className="kt-alert kt-alert--error" role="alert">{errorMessage}</p>}
            <button className="feature-button" type="submit" disabled={loading || addresses.length === 0 || addressOutOfZone}>
              {createQuote.isPending ? "جارٍ إنشاء عرض السعر..." : "إنشاء عرض سعر"}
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
                  <div><dt>الفني</dt><dd>{formatMoney(quote.technician?.fee)}</dd></div>
                  <div className="feature-price-total"><dt>الإجمالي</dt><dd>{formatMoney(quote.totalAmount)}</dd></div>
                </dl>
                <button className="feature-button" type="button" disabled={loading} onClick={() => setConfirmOpen(true)}>
                  تأكيد الطلب
                </button>
                {errorMessage && errorScope === "confirm" && <p className="kt-alert kt-alert--error" role="alert">{errorMessage}</p>}
              </>
            ) : (
              <p className="checkout-quote-hint">تحقق من التوفر ليظهر سعر الإيجار والتوصيل والتأمين قبل التأكيد.</p>
            )}
          </aside>
        </div>
      )}
      <LazyConfirmDialog
        open={confirmOpen}
        title="تأكيد الطلب"
        description="راجع التفاصيل أدناه. بعد التأكيد يُسجَّل الطلب ولا يمكن تعديله من هنا."
        confirmLabel="تأكيد وإرسال الطلب"
        loading={confirmOrder.isPending}
        onConfirm={() => void handleConfirmOrder()}
        onCancel={() => setConfirmOpen(false)}
      >
        {quote && (
          <dl className="feature-price-list kt-dialog__summary">
            <div><dt>عدد الأدوات</dt><dd>{itemCount}</dd></div>
            <div><dt>الاستلام</dt><dd>{new Date(startAt).toLocaleString("ar")}</dd></div>
            <div><dt>الإرجاع</dt><dd>{new Date(endAt).toLocaleString("ar")}</dd></div>
            <div><dt>الدفع</dt><dd>{paymentMethod === "CASH" ? "عند الاستلام" : "إلكتروني تجريبي"}</dd></div>
            <div className="feature-price-total"><dt>الإجمالي</dt><dd>{formatMoney(quote.totalAmount)}</dd></div>
            {quote.expiresAt && (
              <div><dt>ينتهي عرض السعر</dt><dd>{new Date(quote.expiresAt).toLocaleTimeString("ar")}</dd></div>
            )}
          </dl>
        )}
      </LazyConfirmDialog>
    </FeaturePage>
  );
}
