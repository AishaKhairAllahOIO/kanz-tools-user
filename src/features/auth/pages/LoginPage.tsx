import { useLocation } from "react-router";
import { useTranslation } from "react-i18next";
import { LoginForm } from "../components/login-form/LoginForm";
import { AUTH_CONSTANTS } from "../types/auth.types";

export function LoginPage() {
  const { t } = useTranslation("auth");
  const state = useLocation().state as Record<string, boolean> | null;
  const success = state?.[AUTH_CONSTANTS.navigationStateKeys.passwordResetSucceeded];

  return (
    <>
      {state?.logoutFailed && <p className="auth-api-error" role="alert">{t("headerMenu.logoutError")}</p>}
      {state?.resetExpired && <p className="auth-api-error" role="alert">{t("errors.RESET_TOKEN_INVALID")}</p>}
      {success && <p className="auth-success" role="status">{t("reset.success")}</p>}
      <LoginForm />
    </>
  );
}
