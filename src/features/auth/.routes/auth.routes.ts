import { createElement } from "react";
import type { RouteObject } from "react-router";
import { LoginPage } from "../pages/LoginPage";
import { RegisterPage } from "../pages/RegisterPage";
import { VerifyOtpPage } from "../pages/VerifyOtpPage";
import { ForgotPasswordPage } from "../pages/ForgotPasswordPage";
import { ResetPasswordPage } from "../pages/ResetPasswordPage";
import { GuestRoute } from "../../../app/router/guard/GuestRoute";
import { AUTH_PATHS } from "./auth.paths";

export const authRoutes: RouteObject[] = [
  {
    path: AUTH_PATHS.login,
    element: createElement(GuestRoute, null, createElement(LoginPage)),
  },
  {
    path: AUTH_PATHS.register,
    element: createElement(GuestRoute, null, createElement(RegisterPage)),
  },
  {
    path: AUTH_PATHS.verifyOtp,
    element: createElement(GuestRoute, null, createElement(VerifyOtpPage)),
  },
  {
    path: AUTH_PATHS.forgotPassword,
    element: createElement(GuestRoute, null, createElement(ForgotPasswordPage)),
  },
  {
    path: AUTH_PATHS.resetPassword,
    element: createElement(GuestRoute, null, createElement(ResetPasswordPage)),
  },
];
