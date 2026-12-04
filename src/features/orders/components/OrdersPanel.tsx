import { useState } from "react";
import { orderDisplayId } from "../utils/format";
import { Link } from "react-router";
import { StatePanel } from "@shared/components/StatePanel";
import { PageSkeleton } from "@shared/components/PageSkeleton";
import { formatDate } from "@shared/utils/formatDate";
import { formatMoney } from "@shared/utils/formatCurrency";
import { orderDetailsPath } from "../routes/orders.paths";
import { PRODUCT_PATHS } from "@features/catalog/products/routes/products.paths";
import type { OrderStatus } from "../types/order.types";
import { StatusChip } from "./StatusChip";
import { ORDER_STATUS_LABEL } from "../utils/orderStatus";
import { useOrders } from "../hooks/useOrders";
import { useTranslation } from "react-i18next";
import { t as translate } from "@shared/i18n";

const FILTERS: ReadonlyArray<{ id: OrderStatus | "ALL"; label: string }> = [
  { id: "ALL", label: translate("orders:filter.all") },
  { id: "IN_RENTAL", label: ORDER_STATUS_LABEL.IN_RENTAL },
  { id: "PENDING", label: ORDER_STATUS_LABEL.PENDING },
  { id: "CLOSED", label: ORDER_STATUS_LABEL.CLOSED },
];

export function OrdersPanel() {
  const { t } = useTranslation();
  const [filter, setFilter] = useState<OrderStatus | "ALL">("ALL");
  const query = useOrders(filter === "ALL" ? undefined : filter);
  const orders = query.data?.pages.flatMap((page) => page.items) ?? [];
  if (query.isPending) return <PageSkeleton label={t("orders:panel.loading")} count={2} />;
  if (query.isError) {
    return (
      <StatePanel
        variant="error"
        title={t("orders:panel.loadFailed")}
        description={t("orders:panel.loadFailedHint")}
        actions={<button className="kt-btn" type="button" onClick={() => void query.refetch()}>{t("orders:panel.retry")}</button>}
      />
    );
  }
  if (orders.length === 0 && filter === "ALL") {
    return (
      <StatePanel
        variant="empty"
        title={t("orders:panel.emptyTitle")}
        description={t("orders:panel.emptyHint")}
        actions={<Link className="kt-btn" to={PRODUCT_PATHS.list}>{t("orders:panel.browseProducts")}</Link>}
      />
    );
  }
  return (
    <>
      <div className="opanel-filters" role="group" aria-label={t("orders:panel.filterLabel")}>
        {FILTERS.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`opanel-filters__btn${filter === item.id ? " is-active" : ""}`}
            aria-pressed={filter === item.id}
            onClick={() => setFilter(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>
      {orders.length === 0 && (
        <StatePanel variant="empty" title={t("orders:panel.noMatchTitle")} description={t("orders:panel.noMatchHint")} />
      )}
      <ul className="opanel">
        {orders.map((order, index) => (
          <li key={order.id} style={{ "--opanel-i": index } as React.CSSProperties}>
            <Link className="opanel__card" to={orderDetailsPath(order.id)}>
              <div className="opanel__info">
                <div className="opanel__top">
                  <span className="opanel__ref" dir="ltr">{orderDisplayId(order.orderNumber || order.id)}</span>
                  <StatusChip status={order.status} />
                </div>
                <strong className="opanel__title">{t("orders:panel.orderTitle")}</strong>
                {order.createdAt && <span className="opanel__meta">{formatDate(order.createdAt)}</span>}
              </div>
              <div className="opanel__side">
                {order.totalAmount && (
                  <div className="opanel__total">
                    <small>{t("orders:panel.totalCost")}</small>
                    <strong>{formatMoney(order.totalAmount)}</strong>
                  </div>
                )}
                <span className="opanel__btn">{t("orders:panel.details")}</span>
              </div>
            </Link>
          </li>
        ))}
      </ul>
      {query.hasNextPage && (
        <button className="kt-btn kt-btn--outline" type="button" disabled={query.isFetchingNextPage} onClick={() => void query.fetchNextPage()}>
          {query.isFetchingNextPage ? t("orders:panel.loadingMore") : t("orders:panel.loadMore")}
        </button>
      )}
    </>
  );
}
