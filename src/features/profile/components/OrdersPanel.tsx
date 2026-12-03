import { Link } from "react-router";
import { StatePanel } from "../../../shared/components/StatePanel";
import { PageSkeleton } from "../../../shared/components/PageSkeleton";
import { formatDate } from "../../../shared/utils/formatDate";
import { formatMoney } from "../../../shared/utils/formatCurrency";
import { orderDetailsPath, ORDERS_PATHS } from "../../orders/.routes/orders.paths";
import { PRODUCT_PATHS } from "../../products/.routes/products.paths";
import { useMyOrders } from "../hooks/useAccountData";

const STATUS_LABEL: Record<string, string> = {
  PENDING: "قيد المراجعة",
  ASSIGNED: "تم التعيين",
  SENT: "في الطريق",
  RECEIVED: "تم الاستلام",
  IN_RENTAL: "قيد الإيجار",
  RETURNED: "تم الإرجاع",
  QUALITY_CHECKED: "تم الفحص",
  CLOSED: "مكتمل",
  CANCELLED: "ملغي",
};

export function OrdersPanel() {
  const query = useMyOrders();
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
  return (
    <>
    <ul className="profile-list">
      {query.data.map((order) => (
        <li key={order.id}>
          <Link className="kt-panel profile-list__item" to={orderDetailsPath(order.id)}>
          <div>
            <strong>طلب {order.orderNumber ?? order.id.slice(0, 8)}</strong>
            {order.createdAt && <span className="profile-list__meta">{formatDate(order.createdAt)}</span>}
          </div>
          <span className="kt-tag">{STATUS_LABEL[order.status] ?? order.status}</span>
          {order.totalAmount && <span className="profile-list__total">{formatMoney(order.totalAmount)}</span>}
          </Link>
        </li>
      ))}
    </ul>
    <Link className="kt-btn kt-btn--outline" to={ORDERS_PATHS.list}>كل الطلبات</Link>
    </>
  );
}
