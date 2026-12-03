import { ORDER_STATUS_HINT, ORDER_STATUS_LABEL, ORDER_STEPS } from "../lib/orderStatus";
import { formatDateTime } from "../lib/format";
import type { OrderDetail } from "../types/order.types";

/** Vertical progress: finished steps are filled, the current one pulses, the rest are muted. */
export function OrderTimeline({ order }: { order: OrderDetail }) {
  const reachedAt = new Map(order.history.map((entry) => [entry.toStatus, entry.createdAt]));
  const currentIndex = ORDER_STEPS.indexOf(order.status);
  const cancelled = order.status === "CANCELLED";

  return (
    <ol className="order-timeline" aria-label="مراحل الطلب">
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
              {current && <span>{ORDER_STATUS_HINT[step]}</span>}
              {at && (done || current) && <time dateTime={at}>{formatDateTime(at)}</time>}
            </div>
          </li>
        );
      })}
      {cancelled && (
        <li className="order-timeline__step is-cancelled">
          <span className="order-timeline__dot" aria-hidden="true">✕</span>
          <div className="order-timeline__text">
            <strong>{ORDER_STATUS_LABEL.CANCELLED}</strong>
            <span>{ORDER_STATUS_HINT.CANCELLED}</span>
          </div>
        </li>
      )}
    </ol>
  );
}
