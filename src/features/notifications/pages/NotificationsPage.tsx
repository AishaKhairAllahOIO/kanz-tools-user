import { Link, useNavigate } from "react-router";
import { FeaturePage } from "../../../shared/components/FeaturePage";
import { PageSkeleton } from "../../../shared/components/PageSkeleton";
import { StatePanel } from "../../../shared/components/StatePanel";
import { formatDateTime } from "../../orders/lib/format";
import { orderDetailsPath, ORDERS_PATHS } from "../../orders/.routes/orders.paths";
import { useMarkAllNotificationsRead, useMarkNotificationRead, useNotifications } from "../hooks/useNotifications";
import type { AppNotification } from "../api/notifications.api";

/** Notifications from GET /notifications; opening one marks it read and, for orders, goes to the order. */
export function NotificationsPage() {
  const navigate = useNavigate();
  const query = useNotifications();
  const markRead = useMarkNotificationRead();
  const markAll = useMarkAllNotificationsRead();
  const items = query.data?.pages.flatMap((page) => page.items) ?? [];
  const unread = query.data?.pages[0]?.unreadCount ?? 0;

  function open(item: AppNotification) {
    if (!item.isRead) markRead.mutate(item.id);
    if (item.referenceId && item.referenceType?.toUpperCase().includes("ORDER")) navigate(orderDetailsPath(item.referenceId));
  }

  return (
    <FeaturePage title="الإشعارات" description="هنا تصلك تحديثات طلباتك وحجوزاتك.">
      {query.isPending && <PageSkeleton label="جارٍ تحميل الإشعارات" count={3} />}
      {query.isError && (
        <StatePanel
          variant="error"
          title="تعذر تحميل الإشعارات"
          description="تحقق من اتصالك بالإنترنت ثم حاول مرة أخرى."
          actions={<button className="kt-btn" type="button" onClick={() => void query.refetch()}>حاول مرة أخرى</button>}
        />
      )}
      {query.isSuccess && items.length === 0 && (
        <StatePanel
          variant="empty"
          title="لا توجد إشعارات"
          description="سنخبرك هنا عند تغيّر حالة طلبك أو اقتراب موعد الإرجاع."
          actions={<Link className="kt-btn" to={ORDERS_PATHS.list}>تتبع طلباتي</Link>}
        />
      )}

      {items.length > 0 && (
        <>
          {unread > 0 && (
            <button type="button" className="kt-btn kt-btn--outline notif-readall" disabled={markAll.isPending} onClick={() => markAll.mutate()}>
              تحديد الكل كمقروء ({unread})
            </button>
          )}
          <ul className="notif-list">
            {items.map((item) => (
              <li key={item.id}>
                <button type="button" className={`notif-item${item.isRead ? "" : " is-unread"}`} onClick={() => open(item)}>
                  <span className="notif-item__dot" aria-hidden="true" />
                  <span className="notif-item__text">
                    <strong>{item.title}</strong>
                    {item.body && <span>{item.body}</span>}
                    <time dateTime={item.createdAt}>{formatDateTime(item.createdAt)}</time>
                  </span>
                </button>
              </li>
            ))}
          </ul>
          {query.hasNextPage && (
            <button className="kt-btn kt-btn--outline" type="button" disabled={query.isFetchingNextPage} onClick={() => void query.fetchNextPage()}>
              {query.isFetchingNextPage ? "جارٍ التحميل..." : "عرض المزيد"}
            </button>
          )}
        </>
      )}
    </FeaturePage>
  );
}
