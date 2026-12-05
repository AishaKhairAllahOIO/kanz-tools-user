import { useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { createIdempotencyKey } from "@shared/api/AxiosClient";
import { LazyConfirmDialog } from "@shared/ui/LazyConfirmDialog";
import { toast } from "@shared/hooks/toast.store";
import { formatMoney } from "@shared/utils/formatCurrency";
import { useConfirmOnlineMockPayment } from "@features/orders/payments";
import { ordersKeys } from "../api/orders.keys";
import { PAYMENT_METHOD_LABEL, PAYMENT_STATUS_LABEL } from "../utils/orderStatus";
import { formatDateTime } from "../utils/format";
import type { OrderDetail } from "../types/order.types";
import { useTranslation } from "react-i18next";

export function PaymentCard({ order }: { order: OrderDetail }) {
  const { t } = useTranslation();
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
    if (!key.current) key.current = createIdempotencyKey();
    confirm.mutate(
      { paymentId: payment.id, idempotencyKey: key.current },
      {
        onSuccess: () => {
          key.current = "";
          toast.success(t("orders:payment.success"));
          void queryClient.invalidateQueries({ queryKey: ordersKeys.all });
        },
        onError: () => toast.error(t("orders:payment.failed")),
      },
    );
  }

  return (
    <section className="kt-panel order-card" aria-labelledby="order-payment-title">
      <h2 id="order-payment-title" className="order-card__title">{t("orders:payment.title")}</h2>
      <dl className="order-facts">
        <div><dt>{t("orders:payment.method")}</dt><dd>{PAYMENT_METHOD_LABEL[payment.paymentMethod]}</dd></div>
        <div>
          <dt>{t("orders:payment.status")}</dt>
          <dd><span className={`order-chip order-chip--${payment.status === "PAID" ? "done" : payment.status === "FAILED" ? "bad" : "wait"}`}>{PAYMENT_STATUS_LABEL[payment.status]}</span></dd>
        </div>
        <div><dt>{t("orders:payment.amount")}</dt><dd>{formatMoney(payment.amount)}</dd></div>
        {payment.paidAt && <div><dt>{t("orders:payment.paidAt")}</dt><dd>{formatDateTime(payment.paidAt)}</dd></div>}
      </dl>
      {payment.paymentMethod === "CASH" && payment.status === "PENDING" && (
        <p className="order-card__note">{t("orders:payment.cashNote")}</p>
      )}
      {canPay && (
        <button className="kt-btn kt-btn--block" type="button" disabled={confirm.isPending} onClick={() => setConfirming(true)}>
          {confirm.isPending ? t("orders:payment.confirming") : t("orders:payment.payNow")}
        </button>
      )}
      <LazyConfirmDialog
        open={confirming}
        title={t("orders:payment.confirmTitle")}
        description={t("orders:payment.confirmMessage")}
        confirmLabel={t("orders:payment.confirmTitle")}
        loading={confirm.isPending}
        onConfirm={pay}
        onCancel={() => setConfirming(false)}
      >
        <dl className="feature-price-list kt-dialog__summary">
          <div><dt>{t("orders:payment.method")}</dt><dd>{PAYMENT_METHOD_LABEL[payment.paymentMethod]}</dd></div>
          <div className="feature-price-total"><dt>{t("orders:payment.amount")}</dt><dd>{formatMoney(payment.amount)}</dd></div>
        </dl>
      </LazyConfirmDialog>
    </section>
  );
}
