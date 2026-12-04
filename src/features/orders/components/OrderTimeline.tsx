import { ORDER_STATUS_HINT, ORDER_STATUS_LABEL, ORDER_STEPS } from "../utils/orderStatus";
import { formatDateTime } from "../utils/format";
import type { OrderDetail } from "../types/order.types";
import { useTranslation } from "react-i18next";

export function OrderTimeline({ order }: { order: OrderDetail }) {
  const { t } = useTranslation();
  const reachedAt = new Map(order.history.map((entry) => [entry.toStatus, entry.createdAt]));
  const currentIndex = ORDER_STEPS.indexOf(order.status);
  const cancelled = order.status === "CANCELLED";

  return (
    <>
    <ol className="order-timeline" aria-label={t("orders:timeline.label")}>
      {ORDER_STEPS.map((step, index) => {
        const done = !cancelled && index < currentIndex;
        const current = !cancelled && index === currentIndex;
        const at = reachedAt.get(step);
        return (
          <li
            key={step}
            className={`order-timeline__step${done ? " is-done" : ""}${current ? " is-current" : ""}`}
            aria-current={current ? "step" : undefined}
          >
            <span className="order-timeline__dot" aria-hidden="true">{done ? "✓" : index + 1}</span>
            <div className="order-timeline__text">
              <strong>{ORDER_STATUS_LABEL[step]}</strong>
              {at && (done || current) && index > 0 && <time dateTime={at}>{formatDateTime(at)}</time>}
            </div>
          </li>
        );
      })}
      {cancelled && (
        <li className="order-timeline__step is-cancelled">
          <span className="order-timeline__dot" aria-hidden="true">✕</span>
          <div className="order-timeline__text">
            <strong>{ORDER_STATUS_LABEL.CANCELLED}</strong>
          </div>
        </li>
      )}
    </ol>
    <p className="order-timeline__hint">{ORDER_STATUS_HINT[order.status]}</p>
    </>
  );
}
