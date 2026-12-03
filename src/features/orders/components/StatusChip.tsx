import { ORDER_STATUS_LABEL, orderTone } from "../lib/orderStatus";
import type { OrderStatus } from "../types/order.types";

export function StatusChip({ status }: { status: OrderStatus }) {
  return <span className={`order-chip order-chip--${orderTone(status)}`}>{ORDER_STATUS_LABEL[status]}</span>;
}
