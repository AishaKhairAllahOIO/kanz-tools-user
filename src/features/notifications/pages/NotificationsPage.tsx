import { Link } from "react-router";
import { FeaturePage } from "../../../shared/components/FeaturePage";
import { StatePanel } from "../../../shared/components/StatePanel";
import { ORDERS_PATHS } from "../../orders/.routes/orders.paths";

/** The backend has no notifications endpoint yet, so this page is the designed empty state. */
export function NotificationsPage() {
  return (
    <FeaturePage
      title="الإشعارات"
      description="هنا تصلك تحديثات طلباتك وحجوزاتك."
    >
      <StatePanel
        variant="empty"
        title="لا توجد إشعارات"
        description="سنخبرك هنا عند تغيّر حالة طلبك أو اقتراب موعد الإرجاع."
        actions={<Link className="kt-btn" to={ORDERS_PATHS.list}>تتبع طلباتي</Link>}
      />
    </FeaturePage>
  );
}
