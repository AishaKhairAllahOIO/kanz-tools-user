import { useRef } from "react";
import { Link, useLocation } from "react-router";
import { createIdempotencyKey } from "../../../../shared/api/axiosClient";
import { FeaturePage } from "../../../../shared/components/FeaturePage";
import { orderDetailsPath, ORDERS_PATHS } from "../../../orders/.routes/orders.paths";
import { PACKAGE_PATHS } from "../../../core/packages/.routes/packages.paths";
import { checkoutOrderConfirmationSchema } from "../schemas/checkout.schema";
import { useConfirmOnlineMockPayment } from "../../../payments/hooks/useConfirmOnlineMockPayment";

function getConfirmation(state: unknown) {
  if (!state || typeof state !== "object" || !("confirmation" in state)) return null;
  const parsed = checkoutOrderConfirmationSchema.safeParse(state.confirmation);
  return parsed.success ? parsed.data : null;
}

export function CheckoutSuccessPage() {
  const { state } = useLocation();
  const confirmation = getConfirmation(state);
  const confirmPayment = useConfirmOnlineMockPayment();
  const idempotencyKey = useRef("");
  const payment = confirmation?.payment;

  function handlePaymentConfirmation() {
    if (!payment || payment.method !== "ONLINE_MOCK") return;
    if (!idempotencyKey.current) idempotencyKey.current = createIdempotencyKey();
    confirmPayment.mutate(
      { paymentId: payment.id, idempotencyKey: idempotencyKey.current },
      { onSuccess: () => { idempotencyKey.current = ""; } },
    );
  }

  return (
    <FeaturePage
      title="تأكيد الطلب"
      description="تعرض هذه الصفحة نتيجة التأكيد التي أعادتها الخدمة."
    >
      {!confirmation && (
        <section className="feature-card" role="status">
          <h2>لا تتوفر بيانات تأكيد الطلب</h2>
          <p>أعد تنفيذ عملية التأكيد لعرض رقم الطلب وبيانات الدفع.</p>
          <Link className="feature-button" to={PACKAGE_PATHS.list}>العودة إلى الباقات</Link>
        </section>
      )}
      {confirmation && (
        <section className="feature-card">
          <span className="feature-status">رقم الطلب {confirmation.orderNumber}</span>
          <h2>تم استلام طلبك، وهو قيد المعالجة</h2>
          <p>حالة الدفع: {confirmPayment.isSuccess ? "تم الدفع" : "بانتظار الدفع"}</p>
          {payment?.method === "ONLINE_MOCK" && !confirmPayment.isSuccess && (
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
            <Link className="feature-button" to={orderDetailsPath(confirmation.orderId)}>تتبع الطلب</Link>
            <Link className="feature-button-secondary" to={ORDERS_PATHS.list}>كل طلباتي</Link>
            <Link className="feature-button-secondary" to={PACKAGE_PATHS.list}>العودة إلى الباقات</Link>
          </div>
        </section>
      )}
    </FeaturePage>
  );
}
