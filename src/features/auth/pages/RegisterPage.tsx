import { Link } from "react-router";
import { useTranslation } from "react-i18next";
import { RegisterForm } from "../components/register-form/RegisterForm";
import { useDocumentTitle } from "../../../shared/hooks/useDocumentTitle";
import { AUTH_PATHS } from "../.routes/auth.paths";

export function RegisterPage() {
  const { t } = useTranslation("auth");
  useDocumentTitle(t("register.title"));

  return (
    <div className="auth-screen">
      <RegisterForm />
      <p className="auth-switch">
        {t("register.haveAccount")}{" "}
        <Link to={AUTH_PATHS.login}>{t("register.login")}</Link>
      </p>
    </div>
  );
}