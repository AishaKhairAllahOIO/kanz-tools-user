import i18n from "i18next";
import { initReactI18next } from "react-i18next";

const LOCALE_FILES = import.meta.glob<Record<string, unknown>>("/src/app/locales/ar/*.json", {
  eager: true,
  import: "default",
});

const resources: Record<string, Record<string, unknown>> = {};
for (const [path, content] of Object.entries(LOCALE_FILES)) {
  const namespace = path.split("/").pop()?.replace(/\.json$/, "");
  if (namespace) resources[namespace] = content;
}

void i18n.use(initReactI18next).init({
  resources: { ar: resources },
  lng: "ar",
  fallbackLng: "ar",
  defaultNS: "auth",
  ns: Object.keys(resources),
  initAsync: false,
  interpolation: { escapeValue: false },
});

export const t = i18n.t.bind(i18n);
export { i18n };
