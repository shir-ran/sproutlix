export const locales = ['he', 'en', 'ru', 'fr', 'ar'] as const

export type Locale = (typeof locales)[number]

export type AppLocale = 'en' | 'he'

export const languageNames: Record<Locale, string> = {
  he: 'עברית',
  en: 'English',
  ru: 'Русский',
  fr: 'Français',
  ar: 'العربية',
}

export function getLocale(value?: string): Locale {
  return locales.includes(value as Locale) ? (value as Locale) : 'en'
}

export function getDirection(locale: Locale) {
  return locale === 'he' || locale === 'ar' ? 'rtl' : 'ltr'
}

export function getAppLocale(value?: string): AppLocale {
  return value === 'he' ? 'he' : 'en'
}
