import type { PropsWithChildren } from "react";
import { Navigate, useLocation } from "react-router";
import { useSession } from "../../../features/core/session/useSession";
import { AUTH_PATHS } from "../../../features/auth/.routes/auth.paths";

export function ProtectedRoute({ children }: PropsWithChildren) {
  const session = useSession();
  const location = useLocation();

  if (!session) {
    const redirect = `${location.pathname}${location.search}`;
    return <Navigate to={`${AUTH_PATHS.login}?redirect=${encodeURIComponent(redirect)}`} replace />;
  }

  return children;
}