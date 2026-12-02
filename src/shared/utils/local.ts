export type AppLanguage = 'ar' | 'en';

export const DEFAULT_LANGUAGE: AppLanguage = 'ar';

const BASE_LOCALE: Record<AppLanguage, string> = {
  ar: 'ar-SY',
  en: 'en-US',
};

export const NUMBERING_SYSTEM: 'latn' | 'arab' = 'latn';

export const APP_TIME_ZONE = 'Asia/Damascus';

let currentLanguage: AppLanguage = DEFAULT_LANGUAGE;

export function getLanguage(): AppLanguage {
  return currentLanguage;
}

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

export function shouldMirrorIcons(language: AppLanguage = currentLanguage): boolean {
  return DIRECTION[language] === 'rtl';
}


export function applyLanguage(language: AppLanguage): void {
  setLanguage(language);
  document.documentElement.lang = language;
  document.documentElement.dir = DIRECTION[language];
}