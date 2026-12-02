import { Link } from "react-router";
import { useTranslation } from "react-i18next";
import { useSession } from "../../../features/core/session/useSession";
import { LANDING_PATHS } from "../../../features/landing/.routes/landing.paths";
import { AUTH_PATHS } from "../../../features/auth/.routes/auth.paths";
import { HeaderAccountActions } from "./HeaderAccountActions";

const NAV_LINKS = [
  { href: "/#landing-home", label: "layout.home" },
  { href: "/#landing-products", label: "layout.products" },
  { href: "/#landing-packages", label: "layout.packages" },
] as const;

export function AppHeader() {
  const session = useSession();
  const { t } = useTranslation("auth");

  return (
    <header className="app-header">
      <div className="app-header-inner">
        <Link className="brand-link" to={LANDING_PATHS.home}>
          <img className="brand-logo" src="/kanz-tools.png" alt={t("layout.brand")} />
        </Link>
        <nav className="app-nav" aria-label={t("layout.mainNav")}>
          {NAV_LINKS.map(({ href, label }) => (
            <a key={href} href={href}>{t(label)}</a>
          ))}
        </nav>
        <div className="app-header-actions app-header-actions-main">
          {session ? (
            <HeaderAccountActions />
          ) : (
            <Link className="app-login-link" to={AUTH_PATHS.login}>
              {t("layout.login")}
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
