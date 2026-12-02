import { Link, useLocation } from "react-router";
import { useTranslation } from "react-i18next";
import { LoginForm } from "../components/login-form/LoginForm";
import { useDocumentTitle } from "../../../shared/hooks/useDocumentTitle";
import { AUTH_PATHS } from "../.routes/auth.paths";
import { AUTH_CONSTANTS } from "../types/auth.types";

export function LoginPage() {
  const { t } = useTranslation("auth");
  const location = useLocation();
  useDocumentTitle(t("login.title"));
  const success = (location.state as Record<string, boolean> | null)?.[AUTH_CONSTANTS.navigationStateKeys.passwordResetSucceeded];
  const logoutFailed = (location.state as Record<string, boolean> | null)?.logoutFailed;

  return (
    <div className="auth-screen">
      {logoutFailed && <p className="feature-error" role="alert">{t("headerMenu.logoutError")}</p>}
      {success && <p className="auth-success" role="status">{t("reset.success")}</p>}
      <LoginForm />
      <p className="auth-switch">
        {t("login.noAccount")}{" "}
        <Link to={AUTH_PATHS.register}>{t("login.register")}</Link>
      </p>
    </div>
  );
}