import { Navigate, useLocation } from "react-router";
import { useTranslation } from "react-i18next";
import { VerifyOtpForm } from "../components/verify-otp-form/VerifyOtpForm";
import { AUTH_CONSTANTS, type OtpPurpose } from "../types/auth.types";
import { useDocumentTitle } from "../../../shared/hooks/useDocumentTitle";
import { AUTH_PATHS } from "../.routes/auth.paths";

type VerifyOtpLocationState = {
  [AUTH_CONSTANTS.navigationStateKeys.phone]?: string;
  [AUTH_CONSTANTS.navigationStateKeys.purpose]?: OtpPurpose;
  [AUTH_CONSTANTS.navigationStateKeys.resendAvailableIn]?: number;
};

export function VerifyOtpPage() {
  const { t } = useTranslation("auth");
  const location = useLocation();
  const state = location.state as VerifyOtpLocationState | null;
  useDocumentTitle(t("otp.title"));
  const phone = state?.[AUTH_CONSTANTS.navigationStateKeys.phone];
  const purpose = state?.[AUTH_CONSTANTS.navigationStateKeys.purpose];
  const resendAvailableIn =
    state?.[AUTH_CONSTANTS.navigationStateKeys.resendAvailableIn]
    ?? AUTH_CONSTANTS.resendCooldownSeconds;

  if (!phone || !purpose) {
    return <Navigate to={AUTH_PATHS.login} replace />;
  }

  return (
    <div className="auth-screen">
      <VerifyOtpForm
        phone={phone}
        purpose={purpose}
        initialResendAvailableIn={resendAvailableIn}
      />
    </div>
  );
}