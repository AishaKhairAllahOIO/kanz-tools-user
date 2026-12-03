import { Link, useParams } from "react-router";
import { FeaturePage } from "../../../shared/components/FeaturePage";
import { PageSkeleton } from "../../../shared/components/PageSkeleton";
import { StatePanel } from "../../../shared/components/StatePanel";
import { formatMoney } from "../../../shared/utils/formatCurrency";
import { formatDate } from "../../../shared/utils/formatDate";
import { ORDERS_PATHS } from "../.routes/orders.paths";
import { OrderTimeline } from "../components/OrderTimeline";
import { PaymentCard } from "../components/PaymentCard";
import { StatusChip } from "../components/StatusChip";
import { useOrder } from "../hooks/useOrders";
import { formatPeriod } from "../lib/format";
import { INSURANCE_LABEL, ITEM_STATUS_LABEL } from "../lib/orderStatus";

export function OrderDetailPage() {
  const { orderId = "" } = useParams();
  const query = useOrder(orderId);
  const order = query.data;

  if (query.isPending) {
    return (
      <FeaturePage title="تفاصيل الطلب">
        <PageSkeleton label="جارٍ تحميل الطلب" count={3} />
      </FeaturePage>
    );
  }
  if (query.isError || !order) {
    return (
      <FeaturePage title="تفاصيل الطلب">
        <StatePanel
          variant="error"
          title="تعذر تحميل الطلب"
          description="ربما الطلب غير موجود أو حدثت مشكلة في الاتصال."
          actions={
            <>
              <button className="kt-btn" type="button" onClick={() => void query.refetch()}>حاول مرة أخرى</button>
              <Link className="kt-btn kt-btn--outline" to={ORDERS_PATHS.list}>كل الطلبات</Link>
            </>
          }
        />
      </FeaturePage>
    );
  }

  const technicianFee = Number(order.technicianFee) > 0;

  return (
    <FeaturePage
      title={`طلب ${order.orderNumber}`}
      description={`تم إنشاؤه في ${formatDate(order.createdAt)}`}
    >
      <div className="order-layout">
        <div className="order-layout__main">
          <section className="kt-panel order-card" aria-labelledby="order-status-title">
            <div className="order-card__head">
              <h2 id="order-status-title" className="order-card__title">حالة الطلب</h2>
              <StatusChip status={order.status} />
            </div>
            <OrderTimeline order={order} />
          </section>

          {order.lines.map((line) => (
            <section className="kt-panel order-card" key={line.id}>
              <div className="order-card__head">
                <h2 className="order-card__title">{line.lineName ?? (line.packageType === "CUSTOM" ? "باقة مخصصة" : "باقة")}</h2>
                <span className="order-row__meta">{formatPeriod(line.rentalStart, line.rentalEnd)}</span>
              </div>
              <ul className="order-items">
                {line.items.map((item, index) => (
                  <li key={item.id} className="order-item">
                    <div>
                      <strong>أداة {index + 1}</strong>
                      <span className="order-row__meta">{INSURANCE_LABEL[item.insuranceStatus]}</span>
                    </div>
                    <span className="order-chip order-chip--wait">{ITEM_STATUS_LABEL[item.status]}</span>
                    <span>{formatMoney(item.rentalPrice)}</span>
                  </li>
                ))}
              </ul>
              {line.deliveryAddressSnapshot && (
                <p className="order-card__note">
                  التوصيل إلى: {line.deliveryAddressSnapshot.city} - {line.deliveryAddressSnapshot.area}
                  {line.deliveryAddressSnapshot.street ? `، ${line.deliveryAddressSnapshot.street}` : ""}
                </p>
              )}
            </section>
          ))}
        </div>

        <aside className="order-layout__side">
          <section className="kt-panel order-card" aria-labelledby="order-summary-title">
            <h2 id="order-summary-title" className="order-card__title">ملخص الفاتورة</h2>
            <dl className="order-facts">
              <div><dt>الإيجار</dt><dd>{formatMoney(order.rentalTotal)}</dd></div>
              <div><dt>التأمين (مسترد)</dt><dd>{formatMoney(order.insuranceTotal)}</dd></div>
              <div><dt>التوصيل</dt><dd>{formatMoney(order.deliveryFee)}</dd></div>
              {order.technicianRequested && (
                <div><dt>فني التركيب</dt><dd>{technicianFee ? formatMoney(order.technicianFee) : "مطلوب"}</dd></div>
              )}
              <div className="order-facts__total"><dt>الإجمالي</dt><dd>{formatMoney(order.totalAmount)}</dd></div>
            </dl>
            {order.technicianRequested && (
              <p className="order-card__note">طلبت فنيًا مع هذا الطلب، وسيتواصل معك الفريق لتحديد الموعد.</p>
            )}
          </section>
          <PaymentCard order={order} />
        </aside>
      </div>
    </FeaturePage>
  );
}
