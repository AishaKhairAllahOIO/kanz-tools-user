import type { PropsWithChildren } from "react";
import { Navigate } from "react-router";
import { useSession } from "../../../features/core/session/useSession";
import { LANDING_PATHS } from "../../../features/landing/.routes/landing.paths";

export function GuestRoute({ children }: PropsWithChildren) {
  const session = useSession();

  if (session) {
    return <Navigate to={LANDING_PATHS.home} replace />;
  }

  return children;
}