import { useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { createIdempotencyKey } from "../../../shared/api/axiosClient";
import { LazyConfirmDialog } from "../../../shared/ui/LazyConfirmDialog";
import { toast } from "../../../shared/toast/toast.store";
import { formatMoney } from "../../../shared/utils/formatCurrency";
import { useConfirmOnlineMockPayment } from "../../payments/hooks/useConfirmOnlineMockPayment";
import { ordersKeys } from "../hooks/useOrders";
import { PAYMENT_METHOD_LABEL, PAYMENT_STATUS_LABEL } from "../lib/orderStatus";
import { formatDateTime } from "../lib/format";
import type { OrderDetail } from "../types/order.types";

/** Payment state, plus the one action the backend contract allows: confirming an ONLINE_MOCK payment. */
export function PaymentCard({ order }: { order: OrderDetail }) {
  const { payment } = order;
  const queryClient = useQueryClient();
  const confirm = useConfirmOnlineMockPayment();
  const key = useRef("");
  const [confirming, setConfirming] = useState(false);

  if (!payment) return null;
  const canPay = payment.paymentMethod === "ONLINE_MOCK" && payment.status === "PENDING" && order.status !== "CANCELLED";

  function pay() {
    if (!payment) return;
    setConfirming(false);
    if (!key.current) key.current = createIdempotencyKey(); // a retry replays the same confirmation
    confirm.mutate(
      { paymentId: payment.id, idempotencyKey: key.current },
      {
        onSuccess: () => {
          key.current = "";
          toast.success("تم تأكيد الدفع");
          void queryClient.invalidateQueries({ queryKey: ordersKeys.all });
        },
        onError: () => toast.error("تعذر تأكيد الدفع. حاول مرة أخرى."),
      },
    );
  }

  return (
    <section className="kt-panel order-card" aria-labelledby="order-payment-title">
      <h2 id="order-payment-title" className="order-card__title">الدفع</h2>
      <dl className="order-facts">
        <div><dt>الطريقة</dt><dd>{PAYMENT_METHOD_LABEL[payment.paymentMethod]}</dd></div>
        <div>
          <dt>الحالة</dt>
          <dd><span className={`order-chip order-chip--${payment.status === "PAID" ? "done" : payment.status === "FAILED" ? "bad" : "wait"}`}>{PAYMENT_STATUS_LABEL[payment.status]}</span></dd>
        </div>
        <div><dt>المبلغ</dt><dd>{formatMoney(payment.amount)}</dd></div>
        {payment.paidAt && <div><dt>تاريخ الدفع</dt><dd>{formatDateTime(payment.paidAt)}</dd></div>}
      </dl>
      {payment.paymentMethod === "CASH" && payment.status === "PENDING" && (
        <p className="order-card__note">ادفع المبلغ نقدًا للمندوب عند استلام الأدوات.</p>
      )}
      {canPay && (
        <button className="kt-btn kt-btn--block" type="button" disabled={confirm.isPending} onClick={() => setConfirming(true)}>
          {confirm.isPending ? "جارٍ تأكيد الدفع..." : "ادفع الآن"}
        </button>
      )}
      <LazyConfirmDialog
        open={confirming}
        title="تأكيد الدفع"
        description="سيتم تأكيد الدفع الإلكتروني لهذا الطلب. لا يمكن التراجع عن العملية بعد التأكيد."
        confirmLabel="تأكيد الدفع"
        loading={confirm.isPending}
        onConfirm={pay}
        onCancel={() => setConfirming(false)}
      >
        <dl className="feature-price-list kt-dialog__summary">
          <div><dt>الطريقة</dt><dd>{PAYMENT_METHOD_LABEL[payment.paymentMethod]}</dd></div>
          <div className="feature-price-total"><dt>المبلغ</dt><dd>{formatMoney(payment.amount)}</dd></div>
        </dl>
      </LazyConfirmDialog>
    </section>
  );
}
