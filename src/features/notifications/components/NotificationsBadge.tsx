import { useTranslation } from "react-i18next";
import { useUnreadCount } from "../hooks/useNotifications";
import { usePushSync } from "../hooks/usePush";

export function NotificationsBadge({ enabled }: { enabled: boolean }) {
  const { t } = useTranslation();
  const { data } = useUnreadCount(enabled);
  usePushSync(enabled);
  const count = enabled ? (data ?? 0) : 0;
  if (count === 0) return null;
  return (
    <span className="kt-cart-badge" role="img" aria-label={t("notifications:badge", { count })}>
      {count > 99 ? "99+" : count}
    </span>
  );
}
