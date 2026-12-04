import { getIntlLocale } from './local'

export type Money = string;

export const CURRENCY = 'SYP';

const MONEY_PATTERN = /^[0-9]+(\.[0-9]{1,2})?$/;

export function isMoney(value: unknown): value is Money {
  return typeof value === 'string' && MONEY_PATTERN.test(value);
}

export type MoneyDisplay = 'symbol' | 'code' | 'name' | 'none';

export interface FormatMoneyOptions {
  display?: MoneyDisplay;
  fallback?: string;
}

const formatterCache = new Map<string, Intl.NumberFormat>();

function getFormatter(display: MoneyDisplay): Intl.NumberFormat {
  const locale = getIntlLocale();
  const key = `${locale}|${display}`;

  let formatter = formatterCache.get(key);
  if (!formatter) {
    formatter =
      display === 'none'
        ? new Intl.NumberFormat(locale, { minimumFractionDigits: 0, maximumFractionDigits: 2 })
        : new Intl.NumberFormat(locale, {
            style: 'currency',
            currency: CURRENCY,
            currencyDisplay: display,
            minimumFractionDigits: 0,
            maximumFractionDigits: 2,
          });
    formatterCache.set(key, formatter);
  }
  return formatter;
}

export function formatMoney(value: Money | null | undefined, options: FormatMoneyOptions = {}): string {
  const { display = 'symbol', fallback = '—' } = options;

  if (value === null || value === undefined) return fallback;
  if (!isMoney(value)) return fallback;

  const formatter = getFormatter(display);
  const formatDecimal = formatter.format as (decimal: string) => string;
  return formatDecimal(value);
}
