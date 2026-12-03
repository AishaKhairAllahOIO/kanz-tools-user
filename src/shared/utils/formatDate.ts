import { getIntlLocale } from "./local";

/** "5 ديسمبر 2026" — Gregorian, Latin digits (same as the rest of the app). */
export function formatDate(value: string): string {
  return new Intl.DateTimeFormat(getIntlLocale(), { day: "numeric", month: "long", year: "numeric" }).format(
    new Date(value),
  );
}
