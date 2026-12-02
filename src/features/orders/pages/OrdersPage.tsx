import { Link } from "react-router";
import { FeaturePage } from "../../../shared/components/FeaturePage";
import { formatDate } from "../../../shared/utils/formatDate";
import { formatMoney } from "../../../shared/utils/formatCurrency";
import { ORDER_PATHS } from "../.routes/orders.paths";
import { useOrders } from "../hooks/useOrders";

const ORDER_STATUS: Record<string, string> = {
  PENDING: "قيد الانتظار",
  ASSIGNED: "تم تأكيد الحجز",
  SENT: "في الطريق",
  RECEIVED: "تم التسليم",
  IN_RENTAL: "قيد الإيجار",
  RETURNED: "تم الإرجاع",
  QUALITY_CHECKED: "قيد الفحص",
  CLOSED: "مكتمل",
  CANCELLED: "ملغي",
};

export function OrdersPage() {
  const ordersQuery = useOrders({ limit: 50 });
  const orders = ordersQuery.data?.items ?? [];

  return (
    <FeaturePage title="طلباتي" description="تابع حجوزاتك ومواعيد الإيجار والدفع.">
      {ordersQuery.isPending && <div className="product-detail-skeleton" role="status">جارٍ تحميل الطلبات...</div>}
      {ordersQuery.isError && (
        <div className="feature-error-row" role="alert">
          <p>تعذر تحميل الطلبات.</p>
          <button className="feature-button-secondary" type="button" onClick={() => void ordersQuery.refetch()}>
            حاول مرة أخرى
          </button>
        </div>
      )}
      {!ordersQuery.isPending && !ordersQuery.isError && orders.length === 0 && (
        <section className="feature-card product-empty-state">
          <h2>لا توجد طلبات بعد</h2>
          <p>ستظهر حجوزاتك هنا بعد إتمام أول طلب.</p>
          <Link className="feature-button" to="/products">تصفح المنتجات</Link>
        </section>
      )}
      <div className="order-list">
        {orders.map((order) => (
            <article className="feature-card order-card" key={order.id}>
              <header className="order-card-heading">
                <div>
                  <p className="order-card-label">رقم الطلب</p>
                  <h2><bdi>{order.orderNumber}</bdi></h2>
                </div>
                <span className="feature-status order-status" data-status={order.status}>
                  {ORDER_STATUS[order.status ?? ""] ?? "حالة غير محددة"}
                </span>
              </header>
              <dl className="order-card-details">
                <div><dt>تاريخ الطلب</dt><dd>{formatDate(order.createdAt)}</dd></div>
                <div><dt>الإجمالي</dt><dd>{formatMoney(order.totalAmount)}</dd></div>
              </dl>
              <div className="feature-actions">
                {order.id && <Link className="feature-button" to={ORDER_PATHS.details.replace(":orderId", order.id)}>تفاصيل الطلب</Link>}
              </div>
            </article>
        ))}
      </div>
    </FeaturePage>
  );
}
