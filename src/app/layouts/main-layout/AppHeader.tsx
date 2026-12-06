import { useEffect, useState, type CSSProperties, type MouseEvent } from "react";
import { createPortal } from "react-dom";
import { Link, useLocation } from "react-router";
import { MenuIcon, type MenuIconName } from "./MobileMenuIcons";
import { useSession } from "@features/auth";
import { LANDING_PATHS } from "@features/landing/routes/landing.paths";
import { AUTH_PATHS } from "@features/auth/routes/auth.paths";
import { CART_PATHS } from "@features/booking/cart/routes/cart.paths";
import { NOTIFICATIONS_PATHS } from "@features/notifications/routes/notifications.paths";
import { LANDING_SECTIONS, scrollToSection, useActiveLandingSection } from "./sectionScroll";
import { PROFILE_PATHS } from "@features/profile/routes/profile.paths";
import { PRODUCT_PATHS } from "@features/catalog/products/routes/products.paths";
import { PACKAGE_PATHS } from "@features/catalog/packages/routes/packages.paths";
import { CartBadge, useCartShake } from "@features/booking/cart";
import { useBellShake } from "@features/notifications/hooks/useBellShake";
import { NotificationsBadge } from "@features/notifications/components/NotificationsBadge";
import userIcon from "@assets/icons/header/header-user.svg";
import cartIcon from "@assets/icons/header/header-cart.svg";
import { useTranslation } from "react-i18next";
import { t as translate } from "@shared/i18n";

const HEADER_CONTENT = {
  login: translate("layout:header.login"),
  profile: translate("layout:header.profile"),
  cart: translate("layout:header.cart"),
  notifications: translate("layout:header.notifications"),
  logo: translate("layout:header.logo"),
} as const;

const NAV_LINKS = [
  { section: "about", label: translate("layout:nav.about") },
  { section: "catalog", label: translate("layout:nav.products") },
  { section: "packages", label: translate("layout:nav.packages") },
  { section: "home", label: translate("layout:nav.home") },
] as const;

type DrawerItem = { icon: MenuIconName; label: string; section?: keyof typeof LANDING_SECTIONS; to?: string };

const DRAWER_ITEMS: readonly DrawerItem[] = [
  { icon: "home", label: translate("layout:nav.home"), section: "home" },
  { icon: "packages", label: translate("layout:nav.packages"), section: "packages" },
  { icon: "tools", label: translate("layout:nav.products"), section: "catalog" },
  { icon: "profile", label: HEADER_CONTENT.profile, to: PROFILE_PATHS.account },
  { icon: "notifications", label: HEADER_CONTENT.notifications, to: NOTIFICATIONS_PATHS.list },
  { icon: "about", label: translate("layout:nav.about"), section: "about" },
];

const CATALOG_PREFIXES = ["/products", "/variants", "/units", "/categories"];
const PACKAGES_PREFIXES = ["/packages"];

const underPrefix = (pathname: string, prefixes: readonly string[]) =>
  prefixes.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));

type IconKey = "profile" | "notifications" | "cart";

export function AppHeader() {
  const { t } = useTranslation();
  const session = useSession();
  const { pathname } = useLocation();
  const isLandingPage = pathname === LANDING_PATHS.home;
  const isCatalogPage = underPrefix(pathname, CATALOG_PREFIXES);
  const isPackagesPage = underPrefix(pathname, PACKAGES_PREFIXES);
  const spy = useActiveLandingSection(isLandingPage);
  const onAuthPage = (Object.values(AUTH_PATHS) as string[]).includes(pathname);
  const activeNav = isLandingPage ? spy : isCatalogPage ? "catalog" : isPackagesPage ? "packages" : onAuthPage ? "home" : null;

  const activeIcon: IconKey | null = pathname.startsWith(CART_PATHS.cart)
    ? "cart"
    : pathname.startsWith(NOTIFICATIONS_PATHS.list)
      ? "notifications"
      : pathname.startsWith(PROFILE_PATHS.account)
        ? "profile"
        : null;

  const iconTarget = (target: string) =>
    session ? target : `${AUTH_PATHS.login}?redirect=${encodeURIComponent(target)}`;

  const [openAt, setOpenAt] = useState<string | null>(null);
  const menuOpen = openAt === pathname;
  const setMenuOpen = (open: boolean | ((v: boolean) => boolean)) =>
    setOpenAt((prev) => ((typeof open === "function" ? open(prev === pathname) : open) ? pathname : null));
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpenAt(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  // Any scroll gesture (wheel, touch drag, keyboard scroll) closes the drawer instead of being locked.
  useEffect(() => {
    if (!menuOpen) return;
    const close = () => setOpenAt(null);
    const opts = { passive: true } as const;
    window.addEventListener("wheel", close, opts);
    window.addEventListener("touchmove", close, opts);
    window.addEventListener("scroll", close, opts);
    return () => {
      window.removeEventListener("wheel", close);
      window.removeEventListener("touchmove", close);
      window.removeEventListener("scroll", close);
    };
  }, [menuOpen]);

  const cartShaking = useCartShake();
  const bellShaking = useBellShake(Boolean(session));

  const iconSlot = (key: IconKey) =>
    `kt-header__icon-slot${activeIcon === key ? " kt-header__icon-slot--current" : ""}`;

  function goToSection(event: MouseEvent<HTMLAnchorElement>, section: keyof typeof LANDING_SECTIONS) {
    if (!isLandingPage || event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
    event.preventDefault();
    scrollToSection(LANDING_SECTIONS[section]);
    window.history.replaceState(null, "", `/#${LANDING_SECTIONS[section]}`);
  }

  function getNavTarget(section: keyof typeof LANDING_SECTIONS) {
    if (!isLandingPage) {
      if (section === "catalog") return PRODUCT_PATHS.list;
      if (section === "packages") return PACKAGE_PATHS.list;
    }
    return { pathname: LANDING_PATHS.home, hash: `#${LANDING_SECTIONS[section]}` };
  }

  return (
    <header className="kt-scope kt-header">
      <div className="kt-header__inner">
        <div className="kt-header__group">
          <div className="kt-header__actions">
            {!session && (
              <Link className="kt-header__login" to={AUTH_PATHS.login} dir="auto">
                {HEADER_CONTENT.login}
              </Link>
            )}
            {session && (
              <button
                type="button"
                className="kt-header__burger"
                aria-label={t("layout:header.menu", { defaultValue: "القائمة" })}
                aria-expanded={menuOpen}
                aria-controls="kt-mobile-menu"
                onClick={() => setMenuOpen((v) => !v)}
              >
                <span aria-hidden="true" />
              </button>
            )}
            <div className={`kt-header__icons${session ? "" : " kt-header__icons--guest"}`}>
              <Link
                className={iconSlot("profile")}
                to={iconTarget(PROFILE_PATHS.account)}
                aria-label={HEADER_CONTENT.profile}
                aria-current={activeIcon === "profile" ? "page" : undefined}
              >
                <span className="kt-header__icon" style={{ "--kt-icon": `url(${userIcon})` } as CSSProperties} aria-hidden="true" />
              </Link>
              <Link
                className={`${iconSlot("notifications")}${bellShaking ? " kt-header__icon-slot--ring" : ""}`}
                to={iconTarget(NOTIFICATIONS_PATHS.list)}
                aria-label={HEADER_CONTENT.notifications}
                aria-current={activeIcon === "notifications" ? "page" : undefined}
              >
                <span className="kt-header__icon kt-header__icon--bell" aria-hidden="true" />
                <NotificationsBadge enabled={Boolean(session)} />
              </Link>
              <Link
                className={`${iconSlot("cart")}${cartShaking ? " kt-header__icon-slot--shake" : ""}`}
                to={iconTarget(CART_PATHS.cart)}
                aria-label={HEADER_CONTENT.cart}
                aria-current={activeIcon === "cart" ? "page" : undefined}
              >
                <span className="kt-header__icon" style={{ "--kt-icon": `url(${cartIcon})` } as CSSProperties} aria-hidden="true" />
                <CartBadge enabled={Boolean(session)} />
              </Link>
            </div>
          </div>

          <nav className="kt-header__nav" aria-label={t("layout:header.mainNav")}>
            {NAV_LINKS.map(({ section, label }) => {
              const isCurrent = activeNav === section;
              return (
                <Link
                  key={section}
                  className={`kt-header__nav-item${isCurrent ? " kt-header__nav-item--current" : ""}`}
                  aria-current={isCurrent ? "location" : undefined}
                  to={getNavTarget(section)}
                  onClick={(event) => goToSection(event, section)}
                >
                  <span className="kt-header__nav-label" dir="auto">
                    {label}
                  </span>
                </Link>
              );
            })}
          </nav>
        </div>

        {session && menuOpen &&
          createPortal(
            <div className="kt-scope kt-drawer-wrap">
              <button type="button" className="kt-header__scrim" aria-label={t("layout:header.close", { defaultValue: "إغلاق" })} onClick={() => setMenuOpen(false)} />
              <nav id="kt-mobile-menu" className="kt-header__drawer" aria-label={t("layout:header.mainNav")}>
                {DRAWER_ITEMS.map((item) => (
                  <Link
                    key={item.icon}
                    className="kt-header__drawer-item"
                    to={item.section ? getNavTarget(item.section) : (item.to ?? "/")}
                    onClick={(event) => item.section && goToSection(event, item.section)}
                  >
                    <MenuIcon name={item.icon} />
                    <span>{item.label}</span>
                  </Link>
                ))}
              </nav>
            </div>,
            document.body,
          )}

        <Link className="kt-header__logo" to={LANDING_PATHS.home} aria-label={HEADER_CONTENT.logo}>
          <img src={`${import.meta.env.BASE_URL}kanz-tools.svg`} alt="" />
        </Link>
      </div>
    </header>
  );
}
