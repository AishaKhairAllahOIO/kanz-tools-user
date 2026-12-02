import { useRef } from "react";
import { Link, useParams } from "react-router";
import { createIdempotencyKey } from "../../../../shared/api/axiosClient";
import { FeaturePage } from "../../../../shared/components/FeaturePage";
import { LoadingState } from "../../../../shared/components/LoadingState";
import { RetryState } from "../../../../shared/components/RetryState";
import { ORDER_PATHS } from "../../../orders/.routes/orders.paths";
import { useOrder } from "../../../orders/hooks/useOrder";
import { useConfirmOnlineMockPayment } from "../../../payments/hooks/useConfirmOnlineMockPayment";

export function CheckoutSuccessPage() {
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
      title="تم استلام طلبك"
      description="يمكنك متابعة حالة الحجز من صفحة الطلبات."
      breadcrumbs={[
        { label: "الرئيسية", to: "/" },
        { label: "السلة", to: "/cart" },
        { label: "إتمام الحجز", to: "/checkout" },
      ]}
    >
      {orderQuery.isPending && <LoadingState label="جارٍ تحميل تأكيد الطلب..." />}
      {orderQuery.isError && (
        <RetryState message="تعذر تحميل بيانات الطلب." onRetry={() => void orderQuery.refetch()} />
      )}
      {order && (
        <section className="feature-card">
          <span className="feature-status">رقم الطلب {order.orderNumber}</span>
          <h2>شكرًا لك، حجزك قيد المعالجة</h2>
          <p>ستجد تحديثات حالة الطلب في تفاصيل الحجز.</p>
          {payment?.status === "PENDING" && payment.paymentMethod === "ONLINE_MOCK" && (
            <div className="feature-section-spaced">
              <p>أكمل تأكيد الدفع الإلكتروني التجريبي للطلب.</p>
              <button
                className="feature-button-secondary"
                type="button"
                disabled={confirmPayment.isPending}
                onClick={handlePaymentConfirmation}
              >
                {confirmPayment.isPending ? "جارٍ تأكيد الدفع..." : "تأكيد الدفع التجريبي"}
              </button>
              {confirmPayment.isError && <p className="feature-error" role="alert">تعذر تأكيد الدفع. حاول مرة أخرى.</p>}
            </div>
          )}
          <div className="feature-actions">
            <Link className="feature-button" to={ORDER_PATHS.details.replace(":orderId", order.id)}>
              تفاصيل الطلب
            </Link>
          </div>
        </section>
      )}
    </FeaturePage>
  );
}
