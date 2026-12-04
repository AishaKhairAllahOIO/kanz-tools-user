import { getIntlLocale } from "./local";

export function formatDate(value: string): string {
  return new Intl.DateTimeFormat(getIntlLocale(), { day: "numeric", month: "long", year: "numeric" }).format(
    new Date(value),
  );
}
