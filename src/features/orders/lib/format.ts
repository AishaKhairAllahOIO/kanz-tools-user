import { getIntlLocale } from "../../../shared/utils/local";

export function formatDateTime(value: string): string {
  return new Intl.DateTimeFormat(getIntlLocale(), {
    day: "numeric", month: "short", hour: "numeric", minute: "2-digit",
  }).format(new Date(value));
}

/** Rental period as "5 ديسمبر ← 8 ديسمبر". */
export function formatPeriod(start: string, end: string): string {
  const f = new Intl.DateTimeFormat(getIntlLocale(), { day: "numeric", month: "long" });
  return `${f.format(new Date(start))} ← ${f.format(new Date(end))}`;
}
