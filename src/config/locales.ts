export const LOCALE_OPTIONS = [
  { code: 'ko', label: '한국어' },
  { code: 'en', label: 'English' },
  { code: 'ja', label: '日本語' },
  { code: 'zh-CN', label: '简体中文' },
  { code: 'zh-TW', label: '繁體中文' },
  { code: 'es', label: 'Español' },
  { code: 'pt-BR', label: 'Português (BR)' },
  { code: 'de', label: 'Deutsch' },
] as const

export const DEFAULT_LOCALE = 'en'
export const LOCALES = LOCALE_OPTIONS.map((locale) => locale.code)

export type AppLocale = (typeof LOCALES)[number]
