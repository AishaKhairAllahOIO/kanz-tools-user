import { useState } from "react";
import { orderDisplayId } from "../../orders/lib/format";
import { Link } from "react-router";
import { StatePanel } from "../../../shared/components/StatePanel";
import { PageSkeleton } from "../../../shared/components/PageSkeleton";
import { formatDate } from "../../../shared/utils/formatDate";
import { formatMoney } from "../../../shared/utils/formatCurrency";
import { orderDetailsPath } from "../../orders/.routes/orders.paths";
import { PRODUCT_PATHS } from "../../products/.routes/products.paths";
import { ReceiptIcon } from "../../../shared/components/icons";
import type { OrderStatus } from "../../orders/types/order.types";
import { StatusChip } from "../../orders/components/StatusChip";
import { ORDER_STATUS_LABEL } from "../../orders/lib/orderStatus";
import { useMyOrders } from "../hooks/useAccountData";

const FILTERS: ReadonlyArray<{ id: OrderStatus | "ALL"; label: string }> = [
  { id: "ALL", label: "الكل" },
  { id: "PENDING", label: ORDER_STATUS_LABEL.PENDING },
  { id: "IN_RENTAL", label: ORDER_STATUS_LABEL.IN_RENTAL },
  { id: "CLOSED", label: ORDER_STATUS_LABEL.CLOSED },
  { id: "CANCELLED", label: ORDER_STATUS_LABEL.CANCELLED },
];

export function OrdersPanel() {
  const query = useMyOrders();
  const [filter, setFilter] = useState<OrderStatus | "ALL">("ALL");
  if (query.isPending) return <PageSkeleton label="جارٍ تحميل الطلبات" count={2} />;
  if (query.isError) {
    return (
      <StatePanel
        variant="error"
        title="تعذر تحميل الطلبات"
        description="تحقق من اتصالك بالإنترنت ثم حاول مرة أخرى."
        actions={<button className="kt-btn" type="button" onClick={() => void query.refetch()}>حاول مرة أخرى</button>}
      />
    );
  }
  if (query.data.length === 0) {
    return (
      <StatePanel
        variant="empty"
        title="لا توجد طلبات بعد"
        description="ستظهر هنا حجوزاتك بعد إتمام أول طلب."
        actions={<Link className="kt-btn" to={PRODUCT_PATHS.list}>تصفح المنتجات</Link>}
      />
    );
  }
  const orders = filter === "ALL" ? query.data : query.data.filter((order) => order.status === filter);
  return (
    <>
      <div className="order-filters opanel-filters" role="tablist" aria-label="تصفية الطلبات">
        {FILTERS.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={filter === item.id}
            className={`order-filter${filter === item.id ? " is-active" : ""}`}
            onClick={() => setFilter(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>
      {orders.length === 0 && (
        <StatePanel variant="empty" title="لا توجد طلبات بهذه الحالة" description="جرّب تصفية أخرى." />
      )}
      <ul className="opanel">
        {orders.map((order, index) => (
          <li key={order.id} style={{ "--opanel-i": index } as React.CSSProperties}>
            <Link className="opanel__card" to={orderDetailsPath(order.id)}>
              <span className="opanel__art" aria-hidden="true"><ReceiptIcon width={44} height={44} /></span>
              <div className="opanel__info">
                <div className="opanel__top">
                  <StatusChip status={order.status as OrderStatus} />
                </div>
                <div className="opanel__heading">
                  <strong className="opanel__title">طلب إيجار أدوات</strong>
                  <span className="opanel__ref" dir="ltr">{orderDisplayId(order.orderNumber || order.id)}</span>
                </div>
                {order.createdAt && <span className="opanel__meta">{formatDate(order.createdAt)}</span>}
              </div>
              <div className="opanel__side">
                {order.totalAmount && (
                  <div className="opanel__total">
                    <small>التكلفة الإجمالية</small>
                    <strong>{formatMoney(order.totalAmount)}</strong>
                  </div>
                )}
                <span className="opanel__btn">تفاصيل الطلب</span>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
