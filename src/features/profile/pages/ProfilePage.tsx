import { useRef, useState, type KeyboardEvent } from "react";
import { useSearchParams } from "react-router";
import { useTranslation } from "react-i18next";
import { FeaturePage } from "../../../shared/components/FeaturePage";
import { PageSkeleton } from "../../../shared/components/PageSkeleton";
import { StatePanel } from "../../../shared/components/StatePanel";
import { FavoritesList } from "../../favorites/components/FavoritesList";
import { AddressesPanel } from "../components/AddressesPanel";
import { HeartIcon, PinIcon, ReceiptIcon, WrenchIcon } from "../../../shared/components/icons";
import { MyToolsPanel } from "../components/MyToolsPanel";
import { OrdersPanel } from "../components/OrdersPanel";
import { EditProfileDialog } from "../components/EditProfileDialog";
import { ProfileHero } from "../components/ProfileHero";
import { useMyProfile } from "../hooks/useMyProfile";

const TABS = [
  { id: "orders", label: "طلباتي (السجل)", Icon: ReceiptIcon },
  { id: "tools", label: "أدواتي للتأجير", Icon: WrenchIcon },
  { id: "favorites", label: "المفضلة", Icon: HeartIcon },
  { id: "addresses", label: "عناويني", Icon: PinIcon },
] as const;
type TabId = (typeof TABS)[number]["id"];
const VALID_TABS: readonly string[] = TABS.map((item) => item.id);

export function ProfilePage() {
  const { t } = useTranslation("auth");
  const profileQuery = useMyProfile();
  const profile = profileQuery.data;
  const [params, setParams] = useSearchParams();
  const requested = params.get("tab");
  const tab: TabId = requested && VALID_TABS.includes(requested) ? (requested as TabId) : "orders";
  const [editing, setEditing] = useState(false);
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const select = (id: TabId, focus = false) => {
    setParams({ tab: id }, { replace: true });
    if (focus) tabRefs.current[id]?.focus();
  };

  // Arrow keys move between tabs (roving tabindex); in RTL the visual order is reversed, so ←/→ follow the DOM.
  const onKeyDown = (event: KeyboardEvent, index: number) => {
    const step = event.key === "ArrowLeft" ? 1 : event.key === "ArrowRight" ? -1 : 0;
    if (step === 0) return;
    event.preventDefault();
    select(TABS[(index + step + TABS.length) % TABS.length].id, true);
  };

  return (
    <FeaturePage title={t("account.title")} hideTitle hideBack>
      {profileQuery.isPending && <PageSkeleton label={t("account.loadingPersonal")} count={2} />}

      {profileQuery.isError && (
        <StatePanel
          variant="error"
          title={t("account.loadPersonalError")}
          description="تحقق من اتصالك بالإنترنت ثم حاول مرة أخرى."
          actions={<button className="kt-btn" type="button" onClick={() => void profileQuery.refetch()}>حاول مرة أخرى</button>}
        />
      )}

      {profile && (
        <div className="profile-page">
          <ProfileHero profile={profile} onEdit={() => setEditing(true)} />

          <div className="profile-tabs" role="tablist" aria-label="أقسام الحساب">
            {TABS.map((item, index) => (
              <button
                key={item.id}
                ref={(node) => { tabRefs.current[item.id] = node; }}
                id={`profile-tab-${item.id}`}
                type="button"
                role="tab"
                aria-selected={tab === item.id}
                aria-controls={`profile-panel-${item.id}`}
                tabIndex={tab === item.id ? 0 : -1}
                className={tab === item.id ? "profile-tab profile-tab--active" : "profile-tab"}
                onClick={() => select(item.id)}
                onKeyDown={(event) => onKeyDown(event, index)}
              >
                <item.Icon width={18} height={18} />
                {item.label}
              </button>
            ))}
          </div>

          <EditProfileDialog open={editing} profile={profile} onClose={() => setEditing(false)} />

          <div id={`profile-panel-${tab}`} role="tabpanel" aria-labelledby={`profile-tab-${tab}`} className="profile-panel">
            {tab === "orders" && <OrdersPanel />}
            {tab === "tools" && <MyToolsPanel />}
            {tab === "favorites" && <FavoritesList />}
            {tab === "addresses" && <AddressesPanel />}
          </div>
        </div>
      )}
    </FeaturePage>
  );
}
