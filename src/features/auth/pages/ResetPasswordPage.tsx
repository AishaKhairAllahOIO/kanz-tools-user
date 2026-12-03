import { useState } from "react";
import { Navigate } from "react-router";
import { ResetPasswordForm } from "../components/reset-password-form/ResetPasswordForm";
import { useSessionStore } from "../../core/session/session.store";
import { AUTH_PATHS } from "../.routes/auth.paths";

export function ResetPasswordPage() {
  // Captured once: the form clears the stored token on success, which must not bounce the page.
  const [resetToken] = useState(() => useSessionStore.getState().resetToken);
  if (!resetToken) return <Navigate to={AUTH_PATHS.login} replace />;
  return <ResetPasswordForm resetToken={resetToken} />;
}
