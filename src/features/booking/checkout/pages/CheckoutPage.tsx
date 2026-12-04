import { useMemo, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router";
import { LazyConfirmDialog } from "@shared/ui/LazyConfirmDialog";
import { FeaturePage } from "@shared/components/FeaturePage";
import { formatMoney } from "@shared/utils/formatCurrency";
import { useAddresses } from "@features/profile/addresses";
import { isServedArea } from "@features/profile/addresses";
import { PROFILE_PATHS } from "@features/profile/routes/profile.paths";
import { ADDRESSES_PATHS } from "@features/profile/addresses/routes/addresses.paths";
import { cartApi } from "@features/booking/cart";
import { cartKeys } from "@features/booking/cart";
import type { Cart } from "@features/booking/cart";
import { useCart } from "@features/booking/cart";
import { useUpdateCartItem } from "@features/booking/cart";
import type { PaymentMethod } from "../types/checkout.types";
import { useCreateCheckoutQuote } from "../hooks/useCreateCheckoutQuote";
import { useConfirmCheckoutOrder } from "../hooks/useConfirmCheckoutOrder";
import { CART_PATHS } from "@features/booking/cart/routes/cart.paths";
import { PACKAGE_PATHS } from "@features/catalog/packages/routes/packages.paths";
import { ProductArtwork, useUnitMedia } from "@features/catalog/products";
import { toApiError } from "@shared/api/ErrorClient";
import { describeCheckoutError } from "../utils/checkoutErrors";
import { createIdempotencyKey } from "@shared/api/AxiosClient";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "@shared/hooks/toast.store";
import { ordersKeys } from "@features/orders";
import { Select } from "@shared/ui/Select";
import { DateTimePicker } from "@shared/ui/DateTimePicker";
import { getCartPeriod, getChosenPeriod, useCartPeriodStore, useRemoveCartItem } from "@features/booking/cart";
import { useUnitAvailability } from "@features/booking/availability";
import { useTranslation } from "react-i18next";

function toLocalInput(iso: string) {
  const date = new Date(iso);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
}

export function CheckoutPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const cartQuery = useCart();
  const addressesQuery = useAddresses();
  const updateCartItem = useUpdateCartItem();
  const createQuote = useCreateCheckoutQuote();
  const confirmOrder = useConfirmCheckoutOrder();
  const setCartPeriod = useCartPeriodStore((state) => state.setPeriod);
  const [startAt, setStartAt] = useState(() => (getChosenPeriod() ? toLocalInput(getCartPeriod().start) : ""));
  const [endAt, setEndAt] = useState(() => (getChosenPeriod() ? toLocalInput(getCartPeriod().end) : ""));
  const [addressId, setAddressId] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("CASH");
  const [errorMessage, setErrorMessage] = useState("");
  const [errorScope, setErrorScope] = useState<"quote" | "confirm">("quote");
  const [serverAddressError, setServerAddressError] = useState(false);
  const [idempotencyKey, setIdempotencyKey] = useState("");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [clearing, setClearing] = useState(false);
  const cart = cartQuery.data;
  const addresses = addressesQuery.data ?? [];
  const served = addresses.filter((address) => isServedArea(address.city, address.area));
  const selectedAddressId =
    addressId ||
    (addresses.find((address) => address.isDefault) ?? served[0] ?? addresses[0])?.id ||
    "";
  const selectedAddress = addresses.find((address) => address.id === selectedAddressId);
  const addressOutOfZone = Boolean(selectedAddress && !isServedArea(selectedAddress.city, selectedAddress.area));
  const addressError = addressOutOfZone || serverAddressError
    ? t("checkout:errors.outOfZone")
    : "";
  const lines = useMemo(() => cart?.lines ?? [], [cart?.lines]);
  const cartItems = useMemo(
    () => lines.flatMap((line) => line.items ?? []),
    [lines],
  );
  const itemCount = cartItems.length;
  const mediaOf = useUnitMedia(cartItems.map((item) => item.unitId));
  const removeItem = useRemoveCartItem();
  const periodValid = !Number.isNaN(new Date(startAt).getTime()) && !Number.isNaN(new Date(endAt).getTime());
  const availabilityOf = useUnitAvailability(
    cartItems.map((item) => item.unitId),
    periodValid ? { start: new Date(startAt).toISOString(), end: new Date(endAt).toISOString() } : null,
  );
  const hasBooked = cartItems.some((item) => availabilityOf(item.unitId)?.available === false);
  const quote = createQuote.data;
  const loading = updateCartItem.isPending || createQuote.isPending || confirmOrder.isPending || clearing;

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
      setErrorMessage(t("checkout:errors.cartEmpty"));
      return;
    }
    if (!selectedAddressId) {
      setErrorMessage(t("checkout:errors.addressMissing"));
      return;
    }
    if (addressOutOfZone) return;
    if (hasBooked) {
      setErrorMessage(t("cart:availability.notice"));
      return;
    }
    if (!periodValid) {
      setErrorMessage(t("checkout:errors.periodMissing"));
      return;
    }
    if (new Date(endAt) <= new Date(startAt)) {
      setErrorMessage(t("checkout:errors.returnBeforePickup"));
      return;
    }
    try {
      setIdempotencyKey("");
      setCartPeriod(new Date(startAt).toISOString(), new Date(endAt).toISOString());
      for (const item of cartItems) {
        if (!item.id) throw new Error(t("checkout:errors.cartLineUpdate"));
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
      setErrorMessage(describeCheckoutError(error, t("checkout:errors.quoteFailed")).message);
    }
  }

  async function handleConfirmOrder() {
    setErrorScope("confirm");
    if (!quote?.id) {
      setErrorMessage(t("checkout:errors.quoteFirst"));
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
        setErrorMessage(t("checkout:errors.missingOrderId"));
        return;
      }
      toast.success(t("checkout:success.placed"));
      setClearing(true);
      // The order now holds these units: empty the cart one item at a time (parallel deletes contend on the same cart row).
      for (const item of cartItems) {
        if (!item.id) continue;
        try {
          await cartApi.removeItem(item.id);
        } catch {
          await cartApi.removeItem(item.id).catch(() => undefined);
        }
      }
      queryClient.setQueryData<Cart>(cartKeys.detail(), (current) => current && { ...current, lines: [] });
      await queryClient.invalidateQueries({ queryKey: cartKeys.all });
      void queryClient.invalidateQueries({ queryKey: ordersKeys.all });
      navigate(`${PROFILE_PATHS.account}?tab=orders`, { replace: true });
    } catch (error) {
      const info = describeCheckoutError(error, t("checkout:errors.confirmFailed"));
      if (info.resetQuote) {
        resetQuote();
        setErrorScope("quote");
      }
      setErrorMessage(info.message);
    } finally {
      setClearing(false);
      setConfirmOpen(false);
    }
  }

  if (cartQuery.isPending || addressesQuery.isPending) {
    return <FeaturePage title={t("checkout:page.title")}><div className="product-detail-skeleton" role="status">{t("checkout:page.loading")}</div></FeaturePage>;
  }

  if (cartQuery.isError || addressesQuery.isError) {
    return (
      <FeaturePage title={t("checkout:page.title")}>
        {cartQuery.isError && (
          <div className="feature-error-row" role="alert">
            <p>{t("checkout:page.cartLoadFailed")}</p>
            <button className="feature-button-secondary" type="button" onClick={() => void cartQuery.refetch()}>{t("checkout:page.retry")}</button>
          </div>
        )}
        {addressesQuery.isError && (
          <div className="feature-error-row" role="alert">
            <p>{t("checkout:page.addressesLoadFailed")}</p>
            <button className="feature-button-secondary" type="button" onClick={() => void addressesQuery.refetch()}>{t("checkout:page.retry")}</button>
          </div>
        )}
      </FeaturePage>
    );
  }

  return (
    <FeaturePage title={t("checkout:page.title")} description={t("checkout:page.subtitle")}>
      {lines.length === 0 && (
        <section className="kt-panel co-empty">
          <h2 className="kt-panel__title">{t("checkout:empty.title")}</h2>
          <p className="kt-panel__text">{t("checkout:empty.hint")}</p>
          <Link className="kt-btn" to={PACKAGE_PATHS.list}>{t("checkout:empty.browsePackages")}</Link>
        </section>
      )}
      {lines.length > 0 && (
        <div className="co-layout">
          <form className="co-card" onSubmit={handleRequestQuote}>
            <section className="co-section">
              <h2 className="co-section__title"><span className="co-section__num">1</span>{t("checkout:delivery.title")}</h2>
              {addresses.length > 0 ? (
                <div className="co-field">
                  <span className="co-field__label">{t("checkout:delivery.addressLabel")}</span>
                  <Select
                    label={t("checkout:delivery.addressLabel")}
                    value={selectedAddressId}
                    onChange={(value) => { setAddressId(value); resetQuote(); }}
                    invalid={Boolean(addressError)}
                    describedBy={addressError ? "checkout-address-error" : undefined}
                    options={addresses.map((address) => ({
                      value: address.id,
                      label: `${address.label || (address.addressType === "HOME" ? t("checkout:delivery.type.home") : address.addressType === "WORK" ? t("checkout:delivery.type.work") : t("checkout:delivery.addressFallback"))} — ${address.area}`,
                      description: [address.city, address.street].filter(Boolean).join(t("checkout:delivery.separator")) + (isServedArea(address.city, address.area) ? "" : t("checkout:delivery.outOfZoneSuffix")),
                    }))}
                  />
                  {addressError && (
                    <p id="checkout-address-error" className="kt-alert kt-alert--warning checkout-address-error" role="alert">
                      {addressError}{" "}
                      {selectedAddress && (
                        <Link to={ADDRESSES_PATHS.list}>{t("checkout:delivery.editAddress")}</Link>
                      )}
                    </p>
                  )}
                </div>
              ) : (
                <div className="co-noaddr">
                  <p>{t("checkout:delivery.addAddress")}</p>
                  <Link className="kt-btn kt-btn--outline" to={ADDRESSES_PATHS.list}>{t("checkout:delivery.manageAddresses")}</Link>
                </div>
              )}
            </section>

            <section className="co-section">
              <h2 className="co-section__title"><span className="co-section__num">2</span>{t("checkout:delivery.period")}</h2>
              <div className="co-row">
                <DateTimePicker label={t("checkout:delivery.pickup")} value={startAt} onChange={(value) => { setStartAt(value); resetQuote(); }} />
                <DateTimePicker label={t("checkout:delivery.return")} value={endAt} min={startAt} onChange={(value) => { setEndAt(value); resetQuote(); }} />
              </div>
            </section>

            <section className="co-section">
              <h2 className="co-section__title"><span className="co-section__num">3</span>{t("checkout:payment.title")}</h2>
              <div className="co-field">
                <Select
                  label={t("checkout:payment.title")}
                  value={paymentMethod}
                  onChange={(value) => { setPaymentMethod(value as PaymentMethod); setIdempotencyKey(""); }}
                  options={[
                    { value: "CASH", label: t("checkout:payment.cashOnDelivery") },
                    { value: "ONLINE_MOCK", label: t("checkout:payment.testOnline") },
                  ]}
                />
              </div>
            </section>

            {hasBooked && <p className="kt-alert kt-alert--warning" role="alert">{t("cart:availability.notice")}</p>}
            {errorMessage && errorScope === "quote" && !hasBooked && <p className="kt-alert kt-alert--error" role="alert">{errorMessage}</p>}
            <button className="kt-btn co-submit" type="submit" disabled={loading || addresses.length === 0 || addressOutOfZone || hasBooked}>
              {createQuote.isPending ? t("checkout:quote.creating") : t("checkout:quote.create")}
            </button>
          </form>

          <aside className="co-card co-summary" aria-label={t("checkout:summary.title")}>
            <header className="co-summary__head">
              <div>
                <p className="co-summary__eyebrow">{t("checkout:summary.title")}</p>
                <h2 className="co-summary__title">{t("checkout:summary.selectedTools")}</h2>
                <p className="co-summary__count">{t("checkout:summary.unitsCount")}{" "}{itemCount}</p>
              </div>
              <Link className="kt-btn kt-btn--outline kt-btn--sm" to={CART_PATHS.cart}>{t("checkout:summary.editCart")}</Link>
            </header>
            <ul className="co-items">
              {lines.map((line, index) => (
                <li className="co-line" key={line.id ?? line.package?.id ?? line.items?.map((item) => item.unitId).join("-") ?? index}>
                  {line.package?.name && <h3 className="co-line__name">{line.package.name}</h3>}
                  {line.items?.map((item) => {
                    const name = item.unit?.title ?? item.unit?.variant?.name ?? t("checkout:summary.unitsToRent");
                    const checked = availabilityOf(item.unitId);
                    const blocked = checked?.available === false;
                    const removeIds = line.package ? (line.items ?? []).flatMap((entry) => (entry.id ? [entry.id] : [])) : item.id ? [item.id] : [];
                    return (
                      <div className={`co-item${blocked ? " co-item--blocked" : ""}`} key={item.unitId}>
                        <ProductArtwork
                          name={item.unit?.variant?.name ?? name}
                          media={mediaOf(item.unitId, item.unit?.media)}
                          className="co-item__art"
                        />
                        <div className="co-item__text">
                          <strong className="co-item__name">{name}</strong>
                          {blocked && (
                            <>
                              <span className="co-item__booked" role="status">{checked.label}</span>
                              <button
                                type="button"
                                className="co-item__remove"
                                disabled={removeItem.isPending}
                                onClick={() => removeIds.forEach((id) => removeItem.mutate(id))}
                              >
                                {line.package ? t("cart:availability.removePackageBooked") : t("cart:availability.removeBooked")}
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </li>
              ))}
            </ul>
            {quote ? (
              <>
                <dl className="co-price">
                  <div><dt>{t("checkout:summary.rental")}</dt><dd>{formatMoney(quote.rentalTotal)}</dd></div>
                  <div><dt>{t("checkout:summary.delivery")}</dt><dd>{formatMoney(quote.deliveryFee)}</dd></div>
                  <div><dt>{t("checkout:summary.insurance")}</dt><dd>{formatMoney(quote.insuranceTotal)}</dd></div>
                  <div><dt>{t("checkout:summary.technician")}</dt><dd>{formatMoney(quote.technician?.fee)}</dd></div>
                  <div className="co-price__total"><dt>{t("checkout:summary.total")}</dt><dd>{formatMoney(quote.totalAmount)}</dd></div>
                </dl>
                <button className="kt-btn co-submit" type="button" disabled={loading} onClick={() => setConfirmOpen(true)}>{t("checkout:summary.confirm")}</button>
                {errorMessage && errorScope === "confirm" && <p className="kt-alert kt-alert--error" role="alert">{errorMessage}</p>}
              </>
            ) : (
              <p className="co-hint">{t("checkout:summary.quoteHint")}</p>
            )}
          </aside>
        </div>
      )}
      <LazyConfirmDialog
        open={confirmOpen}
        tone="danger"
        title={t("checkout:confirm.title")}
        description={t("checkout:confirm.description")}
        confirmLabel={t("checkout:confirm.submit")}
        loading={confirmOrder.isPending || clearing}
        onConfirm={() => void handleConfirmOrder()}
        onCancel={() => setConfirmOpen(false)}
      >
        <p className="kt-alert kt-alert--warning kt-dialog__warning" role="note">{t("checkout:confirm.irreversible")}</p>
        {quote && (
          <dl className="feature-price-list kt-dialog__summary">
            <div><dt>{t("checkout:confirm.toolsCount")}</dt><dd>{itemCount}</dd></div>
            <div><dt>{t("checkout:confirm.pickup")}</dt><dd>{new Date(startAt).toLocaleString("ar")}</dd></div>
            <div><dt>{t("checkout:confirm.return")}</dt><dd>{new Date(endAt).toLocaleString("ar")}</dd></div>
            <div><dt>{t("checkout:confirm.payment")}</dt><dd>{paymentMethod === "CASH" ? t("checkout:confirm.paymentCash") : t("checkout:confirm.paymentTest")}</dd></div>
            <div className="feature-price-total"><dt>{t("checkout:summary.total")}</dt><dd>{formatMoney(quote.totalAmount)}</dd></div>
            {quote.expiresAt && (
              <div><dt>{t("checkout:confirm.quoteExpires")}</dt><dd>{new Date(quote.expiresAt).toLocaleTimeString("ar")}</dd></div>
            )}
          </dl>
        )}
      </LazyConfirmDialog>
    </FeaturePage>
  );
}
