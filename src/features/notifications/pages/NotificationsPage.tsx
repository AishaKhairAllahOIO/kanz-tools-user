import { Link, useNavigate } from "react-router";
import { FeaturePage } from "@shared/components/FeaturePage";
import { PageSkeleton } from "@shared/components/PageSkeleton";
import { StatePanel } from "@shared/components/StatePanel";
import { formatDateTime } from "@features/orders";
import { orderDetailsPath, ORDERS_PATHS } from "@features/orders/routes/orders.paths";
import { useMarkAllNotificationsRead, useMarkNotificationRead, useNotifications } from "../hooks/useNotifications";
import type { AppNotification } from "../api/notifications.api";
import { useTranslation } from "react-i18next";
import { usePushPermission } from "../hooks/usePush";

export function NotificationsPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const query = useNotifications();
  const markRead = useMarkNotificationRead();
  const markAll = useMarkAllNotificationsRead();
  const push = usePushPermission();
  const items = query.data?.pages.flatMap((page) => page.items) ?? [];
  const unread = query.data?.pages[0]?.unreadCount ?? 0;

  const titleOf = (item: AppNotification) =>
    item.notificationType ? t(`notifications:types.${item.notificationType}.title`, { defaultValue: item.title }) : item.title;
  const bodyOf = (item: AppNotification) =>
    item.notificationType ? t(`notifications:types.${item.notificationType}.body`, { defaultValue: item.body ?? "" }) : item.body;

  function open(item: AppNotification) {
    if (!item.isRead) markRead.mutate(item.id);
    if (item.referenceId && item.referenceType?.toUpperCase().includes("ORDER")) navigate(orderDetailsPath(item.referenceId));
  }

  return (
    <FeaturePage
      title={t("notifications:title")}
      description={t("notifications:subtitle")}
      headAction={items.length > 0 && unread > 0 ? <button type="button" className="notif-readall" disabled={markAll.isPending} onClick={() => markAll.mutate()}>{t("notifications:markAllRead", { count: unread })}</button> : undefined}
    >
      {push.state === "default" && (
        <div className="notif-push">
          <span>{t("notifications:push.prompt")}</span>
          <button type="button" className="kt-btn" disabled={push.busy} onClick={() => void push.enable()}>{t("notifications:push.enable")}</button>
        </div>
      )}
      {push.state === "denied" && <p className="notif-push notif-push--note">{t("notifications:push.denied")}</p>}
      {query.isPending && <PageSkeleton label={t("notifications:loading")} count={3} />}
      {query.isError && (
        <StatePanel
          variant="error"
          title={t("notifications:loadFailed")}
          description={t("notifications:loadFailedHint")}
          actions={<button className="kt-btn" type="button" onClick={() => void query.refetch()}>{t("notifications:retry")}</button>}
        />
      )}
      {query.isSuccess && items.length === 0 && (
        <StatePanel
          variant="empty"
          title={t("notifications:emptyTitle")}
          description={t("notifications:emptyHint")}
          actions={<Link className="kt-btn" to={ORDERS_PATHS.list}>{t("notifications:trackOrders")}</Link>}
        />
      )}

      {items.length > 0 && (
        <>
          <ul className="notif-list">
            {items.map((item) => (
              <li key={item.id}>
                <button type="button" className={`notif-item${item.isRead ? "" : " is-unread"}`} onClick={() => open(item)}>
                  <span className="notif-item__dot" aria-hidden="true" />
                  <span className="notif-item__text">
                    <strong>{titleOf(item)}</strong>
                    {bodyOf(item) && <span>{bodyOf(item)}</span>}
                    <time dateTime={item.createdAt}>{formatDateTime(item.createdAt)}</time>
                  </span>
                </button>
              </li>
            ))}
          </ul>
          {query.hasNextPage && (
            <button className="kt-btn kt-btn--outline" type="button" disabled={query.isFetchingNextPage} onClick={() => void query.fetchNextPage()}>
              {query.isFetchingNextPage ? t("notifications:loading2") : t("notifications:loadMore")}
            </button>
          )}
        </>
      )}
    </FeaturePage>
  );
}
