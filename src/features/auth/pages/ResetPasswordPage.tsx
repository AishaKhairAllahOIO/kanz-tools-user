import { Navigate } from "react-router";
import { useTranslation } from "react-i18next";
import { ResetPasswordForm } from "../components/reset-password-form/ResetPasswordForm";
import { useSessionStore } from "../../core/session/session.store";
import { useDocumentTitle } from "../../../shared/hooks/useDocumentTitle";
import { AUTH_PATHS } from "../.routes/auth.paths";

export function ResetPasswordPage() {
  const { t } = useTranslation("auth");
  const resetToken = useSessionStore((state) => state.resetToken);
  useDocumentTitle(t("reset.title"));

  if (!resetToken) {
    return <Navigate to={AUTH_PATHS.login} replace />;
  }

  return (
    <div className="auth-screen">
      <ResetPasswordForm resetToken={resetToken} />
    </div>
  );
}
