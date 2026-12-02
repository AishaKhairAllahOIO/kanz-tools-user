import { APP_TIME_ZONE, getIntlLocale } from './local';

export type DateInput = Date | string | number | null | undefined;
export type DateStyle = 'short' | 'medium' | 'long' | 'full';

export interface FormatDateOptions {
  style?: DateStyle;
  timeZone?: string;
  fallback?: string;
}

const DEFAULT_FALLBACK = '—';

const formatterCache = new Map<string, Intl.DateTimeFormat>();

function getFormatter(options: Intl.DateTimeFormatOptions, timeZone: string): Intl.DateTimeFormat {
  const locale = getIntlLocale();
  const key = `${locale}|${timeZone}|${JSON.stringify(options)}`;

  let formatter = formatterCache.get(key);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat(locale, { ...options, timeZone });
    formatterCache.set(key, formatter);
  }
  return formatter;
}

function toDate(value: DateInput): Date | null {
  if (value === null || value === undefined || value === '') return null;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatDate(value: DateInput, options: FormatDateOptions = {}): string {
  const { style = 'medium', timeZone = APP_TIME_ZONE, fallback = DEFAULT_FALLBACK } = options;
  const date = toDate(value);
  if (!date) return fallback;
  return getFormatter({ dateStyle: style }, timeZone).format(date);
}

export function formatTime(value: DateInput, options: Omit<FormatDateOptions, 'style'> = {}): string {
  const { timeZone = APP_TIME_ZONE, fallback = DEFAULT_FALLBACK } = options;
  const date = toDate(value);
  if (!date) return fallback;
  return getFormatter({ timeStyle: 'short' }, timeZone).format(date);
}

export function formatDateTime(value: DateInput, options: FormatDateOptions = {}): string {
  const { style = 'medium', timeZone = APP_TIME_ZONE, fallback = DEFAULT_FALLBACK } = options;
  const date = toDate(value);
  if (!date) return fallback;
  return getFormatter({ dateStyle: style, timeStyle: 'short' }, timeZone).format(date);
}

export function formatDateRange(
  start: DateInput,
  end: DateInput,
  options: FormatDateOptions & { withTime?: boolean } = {},
): string {
  const { style = 'medium', timeZone = APP_TIME_ZONE, fallback = DEFAULT_FALLBACK, withTime = false } = options;
  const startDate = toDate(start);
  const endDate = toDate(end);
  if (!startDate || !endDate) return fallback;

  const formatter = getFormatter(withTime ? { dateStyle: style, timeStyle: 'short' } : { dateStyle: style }, timeZone) as Intl.DateTimeFormat & {
    formatRange(startDate: Date, endDate: Date): string;
  };
  return formatter.formatRange(startDate, endDate);
}

export function toApiDateTime(date: Date): string {
  return date.toISOString();
}

export function parseApiDate(value: DateInput): Date | null {
  return toDate(value);
}