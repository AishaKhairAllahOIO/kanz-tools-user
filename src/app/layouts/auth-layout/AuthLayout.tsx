import { Outlet } from "react-router";
import { AppHeader } from "../main-layout/AppHeader";

export function AuthLayout() {
  return (
    <main className="auth-layout">
      <AppHeader />
      <div className="auth-layout-inner">
        <Outlet />
      </div>
    </main>
  );
}