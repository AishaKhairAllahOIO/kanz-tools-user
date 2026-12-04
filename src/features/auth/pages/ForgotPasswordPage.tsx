import { useLocation, useNavigate } from "react-router";
import { ForgotPasswordForm } from "../components/forgot-password-form/ForgotPasswordForm";
import { goToOtp } from "../utils/authFlow";
import { AUTH_CONSTANTS } from "../types/auth.types";

export function ForgotPasswordPage() {
  const navigate = useNavigate();
  const initialPhone = (useLocation().state as { phone?: string } | null)?.phone;

  return (
    <ForgotPasswordForm
      initialPhone={initialPhone}
      onSuccess={(phone, resendAvailableIn) =>
        goToOtp(navigate, { phone, purpose: AUTH_CONSTANTS.purposes.passwordReset, resendAvailableIn })
      }
    />
  );
}
