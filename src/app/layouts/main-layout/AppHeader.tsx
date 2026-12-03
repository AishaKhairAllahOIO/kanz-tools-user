import type { CSSProperties, MouseEvent } from "react";
import { Link, useLocation } from "react-router";
import { useSession } from "../../../features/core/session/useSession";
import { LANDING_PATHS } from "../../../features/landing/.routes/landing.paths";
import { AUTH_PATHS } from "../../../features/auth/.routes/auth.paths";
import { CART_PATHS } from "../../../features/booking/cart/.routes/cart.paths";
import { NOTIFICATIONS_PATHS } from "../../../features/notifications/.routes/notifications.paths";
import { LANDING_SECTIONS, scrollToSection, useActiveLandingSection } from "./sectionScroll";
import { PROFILE_PATHS } from "../../../features/profile/.routes/profile.paths";
import { CartBadge } from "../../../features/booking/cart/components/CartBadge";
import userIcon from "../../../assets/header/header-user.svg";
import cartIcon from "../../../assets/header/header-cart.svg";

// Copy is taken verbatim from the Figma header (node 14:8537).
const HEADER_CONTENT = {
  login: "تسجيل الدخول",
  profile: "الملف الشخصي",
  cart: "السلة",
  notifications: "الإشعارات",
  logo: "كنز تولز",
} as const;

// Visual order in the Figma header, left to right. Every item scrolls to a landing section.
const NAV_LINKS = [
  { section: "about", label: "من نحن" },
  { section: "catalog", label: "المنتجات" },
  { section: "packages", label: "الباقات" },
  { section: "home", label: "الرئيسية" },
] as const;

const CATALOG_PREFIXES = ["/products", "/variants", "/units", "/categories"];

type IconKey = "profile" | "notifications" | "cart";

export function AppHeader() {
  const session = useSession();
  const { pathname } = useLocation();
  const isLandingPage = pathname === LANDING_PATHS.home;
  const isCatalogPage = CATALOG_PREFIXES.some((prefix) => pathname.startsWith(prefix));
  const spy = useActiveLandingSection(isLandingPage);
  // Auth screens keep "الرئيسية" lit, as in the design.
  const onAuthPage = (Object.values(AUTH_PATHS) as string[]).includes(pathname);
  const activeNav = isLandingPage ? spy : isCatalogPage ? "catalog" : onAuthPage ? "home" : null;

  const activeIcon: IconKey | null = pathname.startsWith(CART_PATHS.cart)
    ? "cart"
    : pathname.startsWith(NOTIFICATIONS_PATHS.list)
      ? "notifications"
      : pathname.startsWith(PROFILE_PATHS.account)
        ? "profile"
        : null;

  /** Signed-out visitors are sent to the login form, then back to where the icon leads. */
  const iconTarget = (target: string) =>
    session ? target : `${AUTH_PATHS.login}?redirect=${encodeURIComponent(target)}`;

  const iconSlot = (key: IconKey) =>
    `kt-header__icon-slot${activeIcon === key ? " kt-header__icon-slot--current" : ""}`;

  function goToSection(event: MouseEvent<HTMLAnchorElement>, section: keyof typeof LANDING_SECTIONS) {
    if (!isLandingPage || event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
    event.preventDefault();
    scrollToSection(LANDING_SECTIONS[section]);
    window.history.replaceState(null, "", `/#${LANDING_SECTIONS[section]}`);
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
            <div className="kt-header__icons">
              <Link
                className={iconSlot("profile")}
                to={iconTarget(PROFILE_PATHS.account)}
                aria-label={HEADER_CONTENT.profile}
                aria-current={activeIcon === "profile" ? "page" : undefined}
              >
                <span className="kt-header__icon" style={{ "--kt-icon": `url(${userIcon})` } as CSSProperties} aria-hidden="true" />
              </Link>
              <Link
                className={iconSlot("notifications")}
                to={iconTarget(NOTIFICATIONS_PATHS.list)}
                aria-label={HEADER_CONTENT.notifications}
                aria-current={activeIcon === "notifications" ? "page" : undefined}
              >
                <span className="kt-header__icon kt-header__icon--bell" aria-hidden="true" />
              </Link>
              <Link
                className={iconSlot("cart")}
                to={iconTarget(CART_PATHS.cart)}
                aria-label={HEADER_CONTENT.cart}
                aria-current={activeIcon === "cart" ? "page" : undefined}
              >
                <span className="kt-header__icon" style={{ "--kt-icon": `url(${cartIcon})` } as CSSProperties} aria-hidden="true" />
                <CartBadge enabled={Boolean(session)} />
              </Link>
            </div>
          </div>

          <nav className="kt-header__nav" aria-label="القائمة الرئيسية">
            {NAV_LINKS.map(({ section, label }) => {
              const isCurrent = activeNav === section;
              return (
                <Link
                  key={section}
                  className={`kt-header__nav-item${isCurrent ? " kt-header__nav-item--current" : ""}`}
                  aria-current={isCurrent ? "location" : undefined}
                  to={{ pathname: LANDING_PATHS.home, hash: `#${LANDING_SECTIONS[section]}` }}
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

        <Link className="kt-header__logo" to={LANDING_PATHS.home} aria-label={HEADER_CONTENT.logo}>
          <img src="/kanz-tools.svg" alt="" />
        </Link>
      </div>
    </header>
  );
}
