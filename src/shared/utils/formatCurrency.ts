import { getIntlLocale, getLanguage, type AppLanguage } from './local'

export type Money = string;

export const CURRENCY = 'SYP';

const MONEY_PATTERN = /^[0-9]+(\.[0-9]{1,2})?$/;

export function isMoney(value: unknown): value is Money {
  return typeof value === 'string' && MONEY_PATTERN.test(value);
}

function toHundredths(value: Money): bigint {
  const [whole, fraction = ''] = value.split('.');
  return BigInt(whole) * 100n + BigInt(fraction.padEnd(2, '0'));
}

function fromHundredths(value: bigint): Money {
  const whole = value / 100n;
  const fraction = (value % 100n).toString().padStart(2, '0');
  return `${whole}.${fraction}`;
}

export function addMoney(a: Money, b: Money): Money {
  return fromHundredths(toHundredths(a) + toHundredths(b));
}

export function sumMoney(values: Money[]): Money {
  return fromHundredths(values.reduce((total, value) => total + toHundredths(value), 0n));
}

/** -1 if a < b, 0 if equal, 1 if a > b */
export function compareMoney(a: Money, b: Money): -1 | 0 | 1 {
  const x = toHundredths(a);
  const y = toHundredths(b);
  return x < y ? -1 : x > y ? 1 : 0;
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
            // Show decimals only when they exist: "50,000" and "50,000.50"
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


export type RentalPeriodUnit = 'HOUR' | 'DAY';

const PERIOD_LABELS: Record<AppLanguage, Record<RentalPeriodUnit, string>> = {
  ar: { HOUR: 'ساعة', DAY: 'يوم' },
  en: { HOUR: 'hour', DAY: 'day' },
};

export function getPeriodLabel(periodUnit: RentalPeriodUnit): string {
  return PERIOD_LABELS[getLanguage()][periodUnit];
}

export function formatRentalPrice(amount: Money, periodUnit: RentalPeriodUnit, options: FormatMoneyOptions = {}): string {
  return `${formatMoney(amount, options)} / ${getPeriodLabel(periodUnit)}`;
}