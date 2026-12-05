import { useState } from "react";
import { Link, useParams } from "react-router";
import { FeaturePage } from "@shared/components/FeaturePage";
import { PageSkeleton } from "@shared/components/PageSkeleton";
import { StatePanel } from "@shared/components/StatePanel";
import { formatMoney } from "@shared/utils/formatCurrency";
import { formatDate } from "@shared/utils/formatDate";
import { ORDERS_PATHS } from "../routes/orders.paths";
import { OrderTimeline } from "../components/OrderTimeline";
import { PaymentCard } from "../components/PaymentCard";
import { StatusChip } from "../components/StatusChip";
import { useOrder } from "../hooks/useOrders";
import { formatPeriod, orderDisplayId } from "../utils/format";
import { INSURANCE_LABEL } from "../utils/orderStatus";
import { useTranslation } from "react-i18next";
import { ProductArtwork, useUnitInfo } from "@features/catalog/products";
import { RatingStars, ReviewDialog, useMyReviews } from "@features/reviews";

export function OrderDetailPage() {
  const { t } = useTranslation();
  const { orderId = "" } = useParams();
  const query = useOrder(orderId);
  const order = query.data;
  const reviewable = order?.status === "CLOSED";
  const myReviews = useMyReviews(reviewable);
  const unitInfo = useUnitInfo(order?.lines.flatMap((line) => line.items.map((item) => item.unitId)));
  const [reviewing, setReviewing] = useState<{ itemId: string; unitId: string } | null>(null);

  if (query.isPending) {
    return (
      <FeaturePage title={t("orders:detail.title")} backTo={ORDERS_PATHS.list}>
        <PageSkeleton label={t("orders:detail.loading")} shape="orderDetail" />
      </FeaturePage>
    );
  }
  if (query.isError || !order) {
    return (
      <FeaturePage title={t("orders:detail.title")}>
        <StatePanel
          variant="error"
          title={t("orders:detail.loadFailed")}
          description={t("orders:detail.loadFailedHint")}
          actions={
            <>
              <button className="kt-btn" type="button" onClick={() => void query.refetch()}>{t("orders:detail.retry")}</button>
              <Link className="kt-btn kt-btn--outline" to={ORDERS_PATHS.list}>{t("orders:detail.allOrders")}</Link>
            </>
          }
        />
      </FeaturePage>
    );
  }

  const technicianFee = Number(order.technicianFee) > 0;
  const starts = order.lines.map((line) => new Date(line.rentalStart).getTime());
  const ends = order.lines.map((line) => new Date(line.rentalEnd).getTime());
  const period = order.lines.length
    ? formatPeriod(new Date(Math.min(...starts)).toISOString(), new Date(Math.max(...ends)).toISOString())
    : null;
  const address = order.lines.find((line) => line.deliveryAddressSnapshot)?.deliveryAddressSnapshot;

  return (
    <FeaturePage
      title={t("orders:detail.title")}
      backTo={ORDERS_PATHS.list}
    >
      <section className="kt-panel order-card order-status-card" aria-labelledby="order-status-title">
        <div className="order-card__head">
          <h2 id="order-status-title" className="order-card__title">{t("orders:detail.status")}{" "}<span className="order-card__code" dir="ltr">{orderDisplayId(order.orderNumber || order.id)}</span>
          </h2>
          <StatusChip status={order.status} />
        </div>
        <OrderTimeline order={order} />
      </section>

      <div className="order-layout">
        <div className="order-layout__main">

          {order.lines.map((line) => (
            <section className="kt-panel order-card" key={line.id}>
              <div className="order-card__head">
                <h2 className="order-card__title">{line.lineName ?? (line.packageType === "CUSTOM" ? t("orders:detail.customPackage") : t("orders:detail.package"))}</h2>
              </div>
              <ul className="order-items">
                {line.items.map((item, index) => (
                  <li key={item.id} className="order-item">
                    <div className="order-item__tool">
                      <ProductArtwork name={unitInfo(item.unitId)?.name ?? ""} media={unitInfo(item.unitId)?.media} className="order-item__art" />
                      <div>
                        <strong>{unitInfo(item.unitId)?.name ?? `${t("orders:detail.tool")} ${index + 1}`}</strong>
                        <span className="order-row__meta">{INSURANCE_LABEL[item.insuranceStatus]}</span>
                      </div>
                    </div>
                    <span>{formatMoney(item.rentalPrice)}</span>
                    {reviewable && (
                      <span className="order-item__rate">
                        {myReviews.data?.get(item.id) ? (
                          <>
                            <span>{t("reviews:yourRating")}</span>
                            <RatingStars value={myReviews.data.get(item.id)!.rating} size={16} />
                          </>
                        ) : (
                          <button className="kt-btn kt-btn--outline" type="button" disabled={myReviews.isPending} onClick={() => setReviewing({ itemId: item.id, unitId: item.unitId })}>
                            {t("reviews:rateAction")}
                          </button>
                        )}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>

        <aside className="order-layout__side">
          <section className="kt-panel order-card" aria-labelledby="order-summary-title">
            <h2 id="order-summary-title" className="order-card__title">{t("orders:detail.invoice")}</h2>
            <dl className="order-facts">
              <div><dt>{t("orders:detail.rental")}</dt><dd>{formatMoney(order.rentalTotal)}</dd></div>
              <div><dt>{t("orders:detail.insurance")}</dt><dd>{formatMoney(order.insuranceTotal)}</dd></div>
              <div><dt>{t("orders:detail.delivery")}</dt><dd>{formatMoney(order.deliveryFee)}</dd></div>
              {order.technicianRequested && (
                <div><dt>{t("orders:detail.technician")}</dt><dd>{technicianFee ? formatMoney(order.technicianFee) : t("orders:detail.required")}</dd></div>
              )}
              <div className="order-facts__total"><dt>{t("orders:detail.total")}</dt><dd>{formatMoney(order.totalAmount)}</dd></div>
            </dl>
            {order.technicianRequested && (
              <p className="order-card__note">{t("orders:detail.technicianNote")}</p>
            )}
          </section>
          <PaymentCard order={order} />
          <section className="kt-panel order-card" aria-labelledby="order-info-title">
            <h2 id="order-info-title" className="order-card__title">{t("orders:detail.deliveryInfo")}</h2>
            <dl className="order-facts order-facts--stack">
              <div><dt>{t("orders:detail.orderDate")}</dt><dd>{formatDate(order.createdAt)}</dd></div>
              {period && <div><dt>{t("orders:detail.rentalPeriod")}</dt><dd>{period}</dd></div>}
              {address && (
                <div>
                  <dt>{t("orders:detail.deliveryAddress")}</dt>
                  <dd>{[address.city, address.area, address.street].filter(Boolean).join(t("orders:detail.separator"))}</dd>
                </div>
              )}
            </dl>
          </section>
        </aside>
      </div>

      <ReviewDialog
        open={Boolean(reviewing)}
        orderId={order.id}
        orderItemId={reviewing?.itemId ?? ""}
        unitId={reviewing?.unitId ?? ""}
        onClose={() => setReviewing(null)}
      />
    </FeaturePage>
  );
}
