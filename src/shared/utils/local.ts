export type AppLanguage = 'ar' | 'en';

export const DEFAULT_LANGUAGE: AppLanguage = 'ar';

const BASE_LOCALE: Record<AppLanguage, string> = {
  ar: 'ar-SY',
  en: 'en-US',
};

export const NUMBERING_SYSTEM: 'latn' | 'arab' = 'latn';

let currentLanguage: AppLanguage = DEFAULT_LANGUAGE;

export function setLanguage(language: AppLanguage): void {
  currentLanguage = language;
}

export function getIntlLocale(language: AppLanguage = currentLanguage): string {
  return `${BASE_LOCALE[language]}-u-ca-gregory-nu-${NUMBERING_SYSTEM}`;
}

const DIRECTION: Record<AppLanguage, 'rtl' | 'ltr'> = {
  ar: 'rtl',
  en: 'ltr',
};


export function applyLanguage(language: AppLanguage): void {
  setLanguage(language);
  document.documentElement.lang = language;
  document.documentElement.dir = DIRECTION[language];
}

const INDIC_DIGITS = /[٠-٩۰-۹٫٬]/g;

/** Text written by the backend/admins may contain Arabic-Indic digits (٠-٩). The app shows Latin digits everywhere (NUMBERING_SYSTEM). */
export function toLatinDigits(text: string): string;
export function toLatinDigits(text: string | undefined | null): string | undefined;
export function toLatinDigits(text: string | undefined | null): string | undefined {
  if (text == null) return undefined;
  return text.replace(INDIC_DIGITS, (char) => {
    const code = char.charCodeAt(0);
    if (code === 0x66b) return ".";
    if (code === 0x66c) return ",";
    return String(code >= 0x6f0 ? code - 0x6f0 : code - 0x660);
  });
}
