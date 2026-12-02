import { useRef } from "react";
import { Link, useParams } from "react-router";
import { FeaturePage } from "../../../shared/components/FeaturePage";
import { LoadingState } from "../../../shared/components/LoadingState";
import { RetryState } from "../../../shared/components/RetryState";
import { formatDate, formatDateRange } from "../../../shared/utils/formatDate";
import { formatMoney } from "../../../shared/utils/formatCurrency";
import { createIdempotencyKey } from "../../../shared/api/axiosClient";
import { ORDER_PATHS } from "../.routes/orders.paths";
import { useOrder } from "../hooks/useOrder";
import { useConfirmOnlineMockPayment } from "../../payments/hooks/useConfirmOnlineMockPayment";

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

const PAYMENT_STATUS: Record<string, string> = {
  PENDING: "بانتظار الدفع",
  PAID: "مدفوع",
  FAILED: "تعذّر الدفع",
};

export function OrderDetailsPage() {
  const { orderId } = useParams();
  const orderQuery = useOrder(orderId ?? "");
  const confirmPayment = useConfirmOnlineMockPayment();
  const idempotencyKey = useRef("");
  const order = orderQuery.data;
  const payment = order?.payment;

  function handlePaymentConfirmation() {
    if (!payment?.id) return;
    if (!idempotencyKey.current) idempotencyKey.current = createIdempotencyKey();
    confirmPayment.mutate(
      { paymentId: payment.id, idempotencyKey: idempotencyKey.current },
      { onSuccess: () => { idempotencyKey.current = ""; } },
    );
  }

  return (
    <FeaturePage
      title={order?.orderNumber ? `الطلب ${order.orderNumber}` : "تفاصيل الطلب"}
      description="تفاصيل الحجز والتوصيل والدفع."
      backTo={ORDER_PATHS.list}
      backLabel="الطلبات"
      breadcrumbs={[
        { label: "الرئيسية", to: "/" },
        { label: "حسابي", to: "/account" },
        { label: "طلباتي", to: ORDER_PATHS.list },
      ]}
    >
      {orderQuery.isPending && <LoadingState label="جارٍ تحميل الطلب..." />}
      {orderQuery.isError && (
        <RetryState message="تعذر العثور على هذا الطلب." onRetry={() => void orderQuery.refetch()} />
      )}
      {order && (
        <div className="feature-grid">
          <section className="feature-card">
            <span className="feature-status">{ORDER_STATUS[order.status] ?? "حالة غير محددة"}</span>
            <h2>تفاصيل الإيجار</h2>
            {order.lines?.map((line) => (
              <div className="feature-section-spaced" key={line.id}>
                <h3>{line.lineName ?? (line.packageType === "CURATED" ? "باقة" : "أدوات مختارة")}</h3>
                <p>{formatDateRange(line.rentalStart, line.rentalEnd)}</p>
                <p>
                  {line.deliveryAddressSnapshot
                    ? `${line.deliveryAddressSnapshot.label ?? "عنوان التوصيل"} — ${line.deliveryAddressSnapshot.city}، ${line.deliveryAddressSnapshot.area}، ${line.deliveryAddressSnapshot.street ?? ""}`
                    : "لم يتم حفظ العنوان."}
                </p>
                <ul className="feature-list">
                  {line.items.map((item) => (
                    <li className="feature-list-item" key={item.id}>
                      <span>الوحدة {item.unitId}</span>
                      <span>{formatMoney(item.rentalPrice)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </section>

          <section className="feature-card">
            <h2>ملخص المبلغ</h2>
            <dl className="feature-price-list">
              <div><dt>الإيجار</dt><dd>{formatMoney(order.rentalTotal)}</dd></div>
              <div><dt>التوصيل</dt><dd>{formatMoney(order.deliveryFee)}</dd></div>
              <div><dt>التأمين</dt><dd>{formatMoney(order.insuranceTotal)}</dd></div>
              <div><dt>الفني</dt><dd>{formatMoney(order.technicianFee)}</dd></div>
              <div className="feature-price-total"><dt>الإجمالي</dt><dd>{formatMoney(order.totalAmount)}</dd></div>
            </dl>
            {payment && (
              <div className="feature-section-spaced">
                <h3>الدفع</h3>
                <p className="feature-status">{PAYMENT_STATUS[payment.status]}</p>
                <p>{payment.paymentMethod === "ONLINE_MOCK" ? "الدفع الإلكتروني التجريبي" : "الدفع عند الاستلام"}</p>
                {payment.paidAt && <p>تاريخ الدفع: {formatDate(payment.paidAt)}</p>}
                {payment.status === "PENDING" && payment.paymentMethod === "ONLINE_MOCK" && (
                  <button
                    className="feature-button"
                    type="button"
                    disabled={confirmPayment.isPending}
                    onClick={handlePaymentConfirmation}
                  >
                    {confirmPayment.isPending ? "جارٍ تأكيد الدفع..." : "تأكيد الدفع التجريبي"}
                  </button>
                )}
                {confirmPayment.isError && <p className="feature-error" role="alert">تعذر تأكيد الدفع. حاول مرة أخرى.</p>}
              </div>
            )}
          </section>

          {order.history && order.history.length > 0 && (
            <section className="feature-card">
              <h2>سجل حالة الطلب</h2>
              <ul className="feature-list">
                {order.history.map((entry) => (
                  <li className="feature-list-item" key={entry.id}>
                    <span>{ORDER_STATUS[entry.toStatus] ?? entry.toStatus}</span>
                    <time dateTime={entry.createdAt}>{formatDate(entry.createdAt)}</time>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      )}
      {order && (
        <div className="feature-actions">
          <Link className="feature-button-secondary" to={ORDER_PATHS.list}>العودة إلى الطلبات</Link>
        </div>
      )}
    </FeaturePage>
  );
}
