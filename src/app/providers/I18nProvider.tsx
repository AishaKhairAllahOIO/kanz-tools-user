import i18n from "i18next";
import { I18nextProvider, initReactI18next } from "react-i18next";
import type { PropsWithChildren } from "react";
import authAr from "../locales/ar/auth.json";
import { applyLanguage } from "../../shared/utils/local";

void i18n.use(initReactI18next).init({
  resources: {
    ar: {
      auth: authAr,
    },
  },
  lng: "ar",
  fallbackLng: "ar",
  defaultNS: "auth",
  ns: ["auth"],
  interpolation: {
    escapeValue: false,
  },
});

applyLanguage("ar");

export function I18nProvider({ children }: PropsWithChildren) {
  return <I18nextProvider i18n={i18n}>{children}</I18nextProvider>;
}
