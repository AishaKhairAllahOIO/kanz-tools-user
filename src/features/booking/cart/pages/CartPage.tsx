import { useMemo, useState } from "react";
import { Link } from "react-router";
import { LazyConfirmDialog } from "@shared/ui/LazyConfirmDialog";
import { FeaturePage } from "@shared/components/FeaturePage";
import { PageSkeleton } from "@shared/components/PageSkeleton";
import { StatePanel } from "@shared/components/StatePanel";
import { CartIcon, TrashIcon } from "@shared/components/icons";
import { formatDate } from "@shared/utils/formatDate";
import { formatMoney } from "@shared/utils/formatCurrency";
import { PACKAGE_PATHS } from "@features/catalog/packages/routes/packages.paths";
import { ProductArtwork, useUnitMedia } from "@features/catalog/products";
import { PRODUCT_PATHS } from "@features/catalog/products/routes/products.paths";
import { CHECKOUT_PATHS } from "@features/booking/checkout/routes/checkout.paths";
import { isPlaceholderPeriod } from "../utils/cartPeriod.store";
import { cartEstimate, duplicateItemIds, itemDailyPrice, itemEstimate, rentalDays } from "../utils/cartTotals";
import { useCartAvailability } from "@features/booking/availability";
import { useCart } from "../hooks/useCart";
import { useRemoveCartItem } from "../hooks/useRemoveCartItem";
import { TechnicianPanel } from "../components/TechnicianPanel";
import { useTranslation } from "react-i18next";

export function CartPage() {
  const { t } = useTranslation();
  const cartQuery = useCart();
  const removeItem = useRemoveCartItem();
  const [pending, setPending] = useState<{ ids: string[]; label: string } | null>(null);
  const [removing, setRemoving] = useState(false);
  // One after another: parallel DELETEs on the same cart contend in the backend and leave items behind.
  const confirmRemove = async () => {
    const ids = pending?.ids ?? [];
    setPending(null);
    setRemoving(true);
    try {
      for (const id of ids) await removeItem.mutateAsync(id);
    } catch {
      // useRemoveCartItem already reports the failure and restores the cart
    } finally {
      setRemoving(false);
    }
  };
  const lines = (cartQuery.data?.lines ?? []).filter((line) => line.items?.length);
  const allItems = lines.flatMap((line) => line.items ?? []);
  const mediaOf = useUnitMedia(allItems.map((item) => item.unitId));
  const technicianFee = cartQuery.data?.technicianRequested ? cartQuery.data.technicianFee : null;
  const estimate = cartEstimate(allItems, technicianFee);
  const starts = allItems.flatMap((item) => (item.startAt ? [item.startAt] : []));
  const ends = allItems.flatMap((item) => (item.endAt ? [item.endAt] : []));
  const periodStart = starts.length ? starts.reduce((a, b) => (a < b ? a : b)) : undefined;
  const periodEnd = ends.length ? ends.reduce((a, b) => (a > b ? a : b)) : undefined;
  const firstItemStart = allItems.find((item) => item.startAt && !isPlaceholderPeriod(item.startAt))?.startAt;
  const availabilityOf = useCartAvailability(
    allItems.length > 0,
    allItems.map((item) => `${item.id}:${item.startAt}:${item.endAt}`).join("|"),
  );
  const duplicates = useMemo(() => duplicateItemIds(allItems), [allItems]);
  const blockedLabel = (item: (typeof allItems)[number]) => {
    const checked = availabilityOf(item.unitId);
    if (checked?.available === false) return checked.label;
    return item.id && duplicates.has(item.id) ? t("cart:availability.duplicate") : "";
  };
  const hasBooked = allItems.some((item) => blockedLabel(item) !== "");

  return (
    <FeaturePage
      title={t("cart:page.title")}
      description={t("cart:page.subtitle")}
    >
      {cartQuery.isPending && <PageSkeleton label={t("cart:page.loading")} count={2} shape="cart" />}

      {cartQuery.isError && (
        <StatePanel
          variant="error"
          title={t("cart:page.loadFailed")}
          description={t("cart:page.loadFailedHint")}
          actions={<button className="kt-btn" type="button" onClick={() => void cartQuery.refetch()}>{t("cart:page.retry")}</button>}
        />
      )}

      {cartQuery.isSuccess && lines.length === 0 && (
        <StatePanel
          variant="empty"
          icon={<CartIcon />}
          title={t("cart:page.emptyTitle")}
          description={t("cart:page.emptyHint")}
          actions={(
            <>
              <Link className="kt-btn" to={PRODUCT_PATHS.list}>{t("cart:page.browseProducts")}</Link>
              <Link className="kt-btn kt-btn--outline" to={PACKAGE_PATHS.list}>{t("cart:page.viewPackages")}</Link>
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
                <section className={`kt-panel cart-line${isPackage ? " cart-line--package" : ""}`} key={line.id ?? index} aria-label={line.package?.name ?? t("cart:line.selectedTools")}>
                  <h2 className="cart-contents__title">{t("cart:contents.title")}</h2>
                  <header className="cart-line__head">
                    <div className="cart-line__title">
                      <h2 className="kt-panel__title">{line.package?.name ?? t("cart:line.customOrder")}</h2>
                      <span className="cart-line__count">{t("cart:line.count", { count: items.length })}</span>
                    </div>
                    {isPackage && (
                      <button
                        className="kt-btn kt-btn--danger"
                        type="button"
                        disabled={removing || removeItem.isPending}
                        onClick={() => setPending({ ids: items.flatMap((item) => (item.id ? [item.id] : [])), label: line.package?.name ?? t("cart:line.packageLabel") })}
                      >{t("cart:line.removePackage")}</button>
                    )}
                  </header>

                  <ul className="cart-items">
                    {items.map((item) => {
                      const name = item.unit?.title ?? item.unit?.variant?.name ?? t("cart:line.unitsToRent");
                      const daily = itemDailyPrice(item);
                      const total = itemEstimate(item);
                      const blockedText = blockedLabel(item);
                      const blocked = blockedText !== "";
                      return (
                        <li className={`cart-item${blocked ? " cart-item--blocked" : ""}`} key={item.id ?? item.unitId}>
                          <ProductArtwork name={item.unit?.variant?.name ?? name} media={mediaOf(item.unitId, item.unit?.media)} className="cart-item__art" />
                          <div className="cart-item__body">
                            <Link className="cart-item__name" to={PRODUCT_PATHS.unitDetails.replace(":unitId", item.unitId)}>{name}</Link>
                            {daily && (
                              <span className="cart-item__meta">{formatMoney(daily)}{" "}{t("cart:line.perDay")}{" "}{rentalDays(item)}{" "}{t("cart:line.day")}</span>
                            )}
                            {blocked && <span className="cart-item__booked" role="status">{blockedText}</span>}
                          </div>
                          <div className="cart-item__side">
                            {total !== undefined && <span className="cart-item__total">{formatMoney(total)}</span>}
                            {blocked && isPackage && (
                              <button
                                className="cart-remove"
                                type="button"
                                disabled={removing || removeItem.isPending}
                                onClick={() => setPending({ ids: items.flatMap((entry) => (entry.id ? [entry.id] : [])), label: line.package?.name ?? t("cart:line.packageLabel") })}
                              >
                                <TrashIcon />{" "}{t("cart:availability.removePackageBooked")}</button>
                            )}
                            {!isPackage && item.id && (
                              <button
                                className="cart-remove"
                                type="button"
                                disabled={removing || removeItem.isPending}
                                onClick={() => item.id && setPending({ ids: [item.id], label: name })}
                                aria-label={t("cart:line.removeItem", { name })}
                              >
                                <TrashIcon />{" "}{t("cart:line.remove")}</button>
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

          <div className="cart-side">
          <aside className="kt-panel cart-summary" aria-label={t("cart:summary.label")}>
            <h2 className="kt-panel__title">{t("cart:summary.title")}</h2>
            <dl className="cart-summary__rows">
              <div><dt>{t("cart:summary.toolsCount")}</dt><dd>{allItems.length}</dd></div>
              <div><dt>{t("cart:summary.ordersCount")}</dt><dd>{lines.length}</dd></div>
              {periodStart && periodEnd && !isPlaceholderPeriod(periodStart) && (
                <div className="cart-summary__period">
                  <dt>{t("cart:summary.duration")}</dt>
                  <dd>{t("cart:summary.from")}{" "}{formatDate(periodStart)}{" "}{t("cart:summary.to")}{" "}{formatDate(periodEnd)}</dd>
                </div>
              )}
              {technicianFee && <div><dt>{t("cart:summary.technician")}</dt><dd>{formatMoney(technicianFee)}</dd></div>}
              <div className="cart-summary__total">
                <dt>{t("cart:summary.estimatedTotal")}</dt>
                <dd>{estimate === undefined ? "—" : formatMoney(estimate)}</dd>
              </div>
            </dl>
            <p className="kt-panel__text">{t("cart:summary.priceNote")}</p>
            {hasBooked && <p className="kt-alert kt-alert--warning" role="alert">{t("cart:availability.notice")}</p>}
          </aside>
          <div className="kt-panel cart-actions">
            <div className="cart-actions__list">
              <Link className="kt-btn kt-btn--block" to={CHECKOUT_PATHS.checkout}>{t("cart:summary.checkout")}</Link>
              <button
                className="cart-summary__clear"
                type="button"
                disabled={removing || removeItem.isPending}
                onClick={() => setPending({ ids: allItems.flatMap((item) => (item.id ? [item.id] : [])), label: t("cart:clear.label") })}
              >
                <TrashIcon />{" "}{t("cart:clear.button")}
              </button>
              <Link className="kt-btn kt-btn--outline kt-btn--block" to={PRODUCT_PATHS.list}>{t("cart:summary.keepBrowsing")}</Link>
            </div>
          </div>
          </div>
        </div>
      )}
      <LazyConfirmDialog
        open={pending !== null}
        tone="danger"
        title={t("cart:confirm.title")}
        description={pending ? t("cart:confirm.message", { label: pending.label }) : undefined}
        confirmLabel={t("cart:confirm.yes")}
        onConfirm={() => void confirmRemove()}
        onCancel={() => setPending(null)}
      />
    </FeaturePage>
  );
}
