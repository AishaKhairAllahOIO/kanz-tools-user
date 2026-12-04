import { useState } from "react";
import { Navigate } from "react-router";
import { ResetPasswordForm } from "../components/reset-password-form/ResetPasswordForm";
import { useSessionStore } from "../store/auth.store";
import { AUTH_PATHS } from "../routes/auth.paths";

export function ResetPasswordPage() {
  const [resetToken] = useState(() => useSessionStore.getState().resetToken);
  if (!resetToken) return <Navigate to={AUTH_PATHS.login} replace />;
  return <ResetPasswordForm resetToken={resetToken} />;
}
