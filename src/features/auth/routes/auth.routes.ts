import type { RouteObject } from "react-router";
import { lazyPage } from "@app/router/lazyRoute";
import { AUTH_PATHS } from "./auth.paths";

// Each auth page is its own chunk so the form schemas (zod) are not part of the first-load bundle.
export const authRoutes: RouteObject[] = [
  { path: AUTH_PATHS.login, ...lazyPage(() => import("../pages/LoginPage"), "LoginPage") },
  { path: AUTH_PATHS.register, ...lazyPage(() => import("../pages/RegisterPage"), "RegisterPage") },
  { path: AUTH_PATHS.verifyOtp, ...lazyPage(() => import("../pages/VerifyOtpPage"), "VerifyOtpPage") },
  { path: AUTH_PATHS.forgotPassword, ...lazyPage(() => import("../pages/ForgotPasswordPage"), "ForgotPasswordPage") },
  { path: AUTH_PATHS.resetPassword, ...lazyPage(() => import("../pages/ResetPasswordPage"), "ResetPasswordPage") },
];
