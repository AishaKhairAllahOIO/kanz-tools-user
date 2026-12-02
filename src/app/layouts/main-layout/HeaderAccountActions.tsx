import { useState } from "react";
import { Home, Logout, Shop, ShoppingBagOne, User } from "@icon-park/react";
import { Link, useLocation, useNavigate } from "react-router";
import { useTranslation } from "react-i18next";
import { AUTH_PATHS } from "../../../features/auth/.routes/auth.paths";
import { useLogout } from "../../../features/auth/hooks/useLogout";
import { useSession } from "../../../features/core/session/useSession";
import { ORDER_PATHS } from "../../../features/orders/.routes/orders.paths";
import { PROFILE_PATHS } from "../../../features/profile/.routes/profile.paths";
import { useMyProfile } from "../../../features/profile/hooks/useMyProfile";
import { PROVIDER_PATHS } from "../../../features/provider/.routes/provider.paths";
import { DropdownPopover } from "../../../shared/components/DropdownPopover";

type PanelState = { locationKey: string; panel: "user" | null };

const USER_MENU_ITEMS = [
  { label: "headerMenu.account", to: PROFILE_PATHS.account, icon: <User /> },
  { label: "headerMenu.addresses", to: PROFILE_PATHS.addresses, icon: <Home /> },
  { label: "headerMenu.orders", to: ORDER_PATHS.list, icon: <ShoppingBagOne /> },
  { label: "headerMenu.provider", to: PROVIDER_PATHS.root, icon: <Shop />, providerOnly: true },
] as const;

export function HeaderAccountActions() {
  const session = useSession();
  const profileQuery = useMyProfile(Boolean(session));
  const { t } = useTranslation("auth");
  const location = useLocation();
  const navigate = useNavigate();
  const [panelState, setPanelState] = useState<PanelState>({
    locationKey: location.key,
    panel: null,
  });
  const open = panelState.locationKey === location.key && panelState.panel === "user";
  const logout = useLogout();
  const userMenuItems = USER_MENU_ITEMS.filter(
    (item) => !("providerOnly" in item) || Boolean(profileQuery.data?.provider),
  );

  if (!session) return null;

  function handleLogout() {
    logout.mutate(undefined, {
      onSettled: (_data, error) => {
        setPanelState({ locationKey: location.key, panel: null });
        navigate(AUTH_PATHS.login, {
          replace: true,
          state: error ? { logoutFailed: true } : null,
        });
      },
    });
  }

  function isCurrentRoute(path: string) {
    if (path === PROFILE_PATHS.account) return location.pathname === path;
    return location.pathname === path || location.pathname.startsWith(`${path}/`);
  }

  return (
    <div className="header-account-actions">
      <DropdownPopover
        id="header-user-menu"
        open={open}
        onOpenChange={(isOpen) => setPanelState({
          locationKey: location.key,
          panel: isOpen ? "user" : null,
        })}
        triggerLabel={t("headerMenu.open")}
        panelLabel={t("headerMenu.open")}
        role="menu"
        triggerClassName="header-user-trigger"
        panelClassName="user-menu-popover"
        trigger={(
          <>
            <User />
            <span className="header-user-trigger-details">
              <strong>{profileQuery.data?.fullName ?? "الحساب"}</strong>
              <span>{profileQuery.data?.phone ?? ""}</span>
            </span>
          </>
        )}
      >
        <div className="user-menu-items">
          {userMenuItems.map((item) => (
            <Link
              className={`user-menu-item${isCurrentRoute(item.to) ? " is-current" : ""}`}
              to={item.to}
              key={item.to}
              role="menuitem"
              aria-current={isCurrentRoute(item.to) ? "page" : undefined}
              onClick={() => setPanelState({ locationKey: location.key, panel: null })}
            >
              {item.icon}<span>{t(item.label)}</span>
            </Link>
          ))}
        </div>
        <div className="user-menu-divider" />
        <button
          className="user-menu-item user-menu-logout"
          type="button"
          role="menuitem"
          disabled={logout.isPending}
          onClick={handleLogout}
        >
          <Logout />
          <span>{logout.isPending ? t("headerMenu.loggingOut") : t("headerMenu.logout")}</span>
        </button>
      </DropdownPopover>
    </div>
  );
}
