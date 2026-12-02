import { useNavigate } from "react-router";
import { useTranslation } from "react-i18next";
import { ForgotPasswordForm } from "../components/forgot-password-form/ForgotPasswordForm";
import { useDocumentTitle } from "../../../shared/hooks/useDocumentTitle";

export function ForgotPasswordPage() {
  const { t } = useTranslation("auth");
  const navigate = useNavigate();
  useDocumentTitle(t("login.forgotPassword"));

  return (
    <div className="auth-screen">
      <ForgotPasswordForm onSuccess={(phone, resendAvailableIn) => {
        navigate("/verify-otp", {
          state: {
            phone,
            purpose: "PASSWORD_RESET",
            resendAvailableIn,
          },
        });
      }} />
    </div>
  );
}
