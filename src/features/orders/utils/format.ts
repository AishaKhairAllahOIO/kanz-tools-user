import { getIntlLocale } from "@shared/utils/local";

export function formatDateTime(value: string): string {
  return new Intl.DateTimeFormat(getIntlLocale(), {
    day: "numeric", month: "short", hour: "numeric", minute: "2-digit",
  }).format(new Date(value));
}

export function formatPeriod(start: string, end: string): string {
  const f = new Intl.DateTimeFormat(getIntlLocale(), { day: "numeric", month: "long" });
  return `${f.format(new Date(start))} ← ${f.format(new Date(end))}`;
}

export function orderDisplayId(source: string | null | undefined): string {
  return source ? `ORD-${source.replace(/-/g, "").slice(0, 6).toUpperCase()}` : "";
}
