import { AUTH_PATHS } from "./auth.paths";

export interface AuthScreen {
  title: string;
  footer?: { text: string; link: string; to: string };
}

const goToRegister = { text: "login.noAccount", link: "login.register", to: AUTH_PATHS.register } as const;

export const AUTH_SCREENS: Record<string, AuthScreen> = {
  [AUTH_PATHS.login]: { title: "login.title", footer: goToRegister },
  [AUTH_PATHS.register]: {
    title: "register.title",
    footer: { text: "register.haveAccount", link: "register.login", to: AUTH_PATHS.login },
  },
  [AUTH_PATHS.forgotPassword]: { title: "forgot.title", footer: goToRegister },
  [AUTH_PATHS.verifyOtp]: { title: "otp.title" },
  [AUTH_PATHS.resetPassword]: { title: "reset.title" },
};
