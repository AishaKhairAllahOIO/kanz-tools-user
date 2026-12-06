import { Link, Outlet, useLocation } from "react-router";
import { useTranslation } from "react-i18next";
import { AppHeader } from "../main-layout/AppHeader";
import { AuthHeading } from "@features/auth";
import { AUTH_SCREENS } from "@features/auth/routes";
import { useDocumentTitle } from "@shared/hooks/useDocumentTitle";
import logo from "@assets/icons/brand/kanz-logo.svg";

export function AuthLayout() {
  const { t } = useTranslation("auth");
  const { pathname } = useLocation();
  const screen = AUTH_SCREENS[pathname];
  useDocumentTitle(screen ? t(screen.title) : "");

  return (
    <main className="auth-layout">
      <AppHeader />
      <div className="auth-layout-inner">
        <div className="auth-brand" aria-hidden="true">
          <img src={logo} alt="" />
        </div>
        <div className="auth-screen">
          {screen && <AuthHeading title={t(screen.title)} />}
          <div className="auth-card">
            <Outlet />
            {screen?.footer && (
              <p className="auth-switch">
                {t(screen.footer.text)} <Link to={screen.footer.to}>{t(screen.footer.link)}</Link>
              </p>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
