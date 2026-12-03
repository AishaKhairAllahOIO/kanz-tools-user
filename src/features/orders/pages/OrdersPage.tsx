import { useState } from "react";
import { Link } from "react-router";
import { FeaturePage } from "../../../shared/components/FeaturePage";
import { PageSkeleton } from "../../../shared/components/PageSkeleton";
import { StatePanel } from "../../../shared/components/StatePanel";
import { formatDate } from "../../../shared/utils/formatDate";
import { formatMoney } from "../../../shared/utils/formatCurrency";
import { PRODUCT_PATHS } from "../../products/.routes/products.paths";
import { StatusChip } from "../components/StatusChip";
import { useOrders } from "../hooks/useOrders";
import { ORDER_STATUS_LABEL } from "../lib/orderStatus";
import { orderDetailsPath } from "../.routes/orders.paths";
import type { OrderStatus } from "../types/order.types";

const FILTERS: ReadonlyArray<{ id: OrderStatus | "ALL"; label: string }> = [
  { id: "ALL", label: "الكل" },
  { id: "PENDING", label: ORDER_STATUS_LABEL.PENDING },
  { id: "IN_RENTAL", label: ORDER_STATUS_LABEL.IN_RENTAL },
  { id: "CLOSED", label: ORDER_STATUS_LABEL.CLOSED },
  { id: "CANCELLED", label: ORDER_STATUS_LABEL.CANCELLED },
];

export function OrdersPage() {
  const [filter, setFilter] = useState<OrderStatus | "ALL">("ALL");
  const query = useOrders(filter === "ALL" ? undefined : filter);
  const orders = query.data?.pages.flatMap((page) => page.items) ?? [];

  return (
    <FeaturePage
      title="طلباتي"
      description="تابع حجوزاتك من التأكيد حتى إرجاع الأدوات."
    >
      <div className="order-filters" role="tablist" aria-label="تصفية الطلبات">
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

      {query.isPending && <PageSkeleton label="جارٍ تحميل الطلبات" count={3} />}
      {query.isError && (
        <StatePanel
          variant="error"
          title="تعذر تحميل الطلبات"
          description="تحقق من اتصالك ثم حاول مرة أخرى."
          actions={<button className="kt-btn" type="button" onClick={() => void query.refetch()}>حاول مرة أخرى</button>}
        />
      )}
      {query.isSuccess && orders.length === 0 && (
        <StatePanel
          variant="empty"
          title={filter === "ALL" ? "لا توجد طلبات بعد" : "لا توجد طلبات بهذه الحالة"}
          description="ستظهر هنا حجوزاتك بعد إتمام أول طلب."
          actions={<Link className="kt-btn" to={PRODUCT_PATHS.list}>تصفح المنتجات</Link>}
        />
      )}

      {orders.length > 0 && (
        <ul className="order-list">
          {orders.map((order, index) => (
            <li key={order.id} style={{ "--order-i": index } as React.CSSProperties}>
              <Link className="kt-panel order-row" to={orderDetailsPath(order.id)}>
                <div className="order-row__main">
                  <strong className="order-row__number">طلب {order.orderNumber}</strong>
                  <span className="order-row__meta">{formatDate(order.createdAt)}</span>
                  {order.technicianRequested && <span className="order-row__tech">مع فني</span>}
                </div>
                <StatusChip status={order.status} />
                <span className="order-row__total">{formatMoney(order.totalAmount)}</span>
                <span className="order-row__go" aria-hidden="true">‹</span>
              </Link>
            </li>
          ))}
        </ul>
      )}

      {query.hasNextPage && (
        <button className="kt-btn kt-btn--outline" type="button" disabled={query.isFetchingNextPage} onClick={() => void query.fetchNextPage()}>
          {query.isFetchingNextPage ? "جارٍ التحميل..." : "عرض المزيد"}
        </button>
      )}
    </FeaturePage>
  );
}
