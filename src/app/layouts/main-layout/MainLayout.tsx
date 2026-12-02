import { useLayoutEffect, useRef } from "react";
import { Link, Outlet, useLocation } from "react-router";
import { useTranslation } from "react-i18next";
import { AUTH_PATHS } from "../../../features/auth/.routes/auth.paths";
import { CART_PATHS } from "../../../features/booking/cart/.routes/cart.paths";
import { LANDING_PATHS } from "../../../features/landing/.routes/landing.paths";
import { ORDER_PATHS } from "../../../features/orders/.routes/orders.paths";
import { PACKAGE_PATHS } from "../../../features/core/packages/.routes/packages.paths";
import { PRODUCT_PATHS } from "../../../features/products/.routes/products.paths";
import { PROFILE_PATHS } from "../../../features/profile/.routes/profile.paths";
import { AppHeader } from "./AppHeader";
import { FloatingCartLink } from "./FloatingCartLink";

const mainScrollPositions = new Map<string, number>();

export function MainLayout() {
  const { t } = useTranslation("auth");
  const location = useLocation();
  const mainRef = useRef<HTMLDivElement>(null);
  const year = new Date().getFullYear();

  useLayoutEffect(() => {
    const main = mainRef.current;
    if (!main) return;

    const locationKey = location.key;
    main.scrollTop = mainScrollPositions.get(locationKey) ?? 0;

    const saveScrollPosition = () => {
      mainScrollPositions.set(locationKey, main.scrollTop);
      if (mainScrollPositions.size > 50) {
        const oldestKey = mainScrollPositions.keys().next().value;
        if (oldestKey) mainScrollPositions.delete(oldestKey);
      }
    };

    main.addEventListener("scroll", saveScrollPosition, { passive: true });
    return () => {
      saveScrollPosition();
      main.removeEventListener("scroll", saveScrollPosition);
    };
  }, [location.key]);

  const footerGroups = [
    {
      title: "footer.help",
      links: [
        { label: "footer.login", to: AUTH_PATHS.login },
        { label: "footer.register", to: AUTH_PATHS.register },
        { label: "footer.forgotPassword", to: AUTH_PATHS.forgotPassword },
      ],
    },
    {
      title: "footer.account",
      links: [
        { label: "footer.profile", to: PROFILE_PATHS.account },
        { label: "footer.orders", to: ORDER_PATHS.list },
      ],
    },
    {
      title: "footer.services",
      links: [
        { label: "footer.products", to: PRODUCT_PATHS.list },
        { label: "footer.packages", to: PACKAGE_PATHS.list },
        { label: "footer.cart", to: CART_PATHS.cart },
      ],
    },
    {
      title: "footer.quickLinks",
      links: [
        { label: "footer.home", to: LANDING_PATHS.home },
        { label: "footer.products", to: PRODUCT_PATHS.list },
        { label: "footer.packages", to: PACKAGE_PATHS.list },
      ],
    },
  ];

  return (
    <div className="app-layout">
      <AppHeader />
      <div className="app-main" ref={mainRef}>
        <Outlet />
        <footer className="app-footer">
          <div className="app-footer-inner">
            <div className="app-footer-main">
              <section className="app-footer-brand">
                <Link className="app-footer-brand-name" to={LANDING_PATHS.home}>
                  {t("layout.brand")}
                </Link>
                <p>{t("landing.footerDescription")}</p>
              </section>
              {footerGroups.map(({ title, links }) => (
                <nav className="app-footer-column" aria-label={t(title)} key={title}>
                  <h2>{t(title)}</h2>
                  <ul>
                    {links.map(({ label, to }) => (
                      <li key={`${label}-${to}`}>
                        <Link to={to}>{t(label)}</Link>
                      </li>
                    ))}
                  </ul>
                </nav>
              ))}
            </div>
            <div className="app-footer-bottom">
              <p>{t("footer.copyright", { year })}</p>
            </div>
          </div>
        </footer>
      </div>
      <FloatingCartLink />
    </div>
  );
}