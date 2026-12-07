// Supported storefront languages and how the initial one is picked.
// The language always lives in the URL as the first segment: /bg/..., /en/..., /ru/...

export const SUPPORTED_LANGS = ['bg', 'en', 'ru'] as const
export type Lang = (typeof SUPPORTED_LANGS)[number]

/** Language names in their own language — the same in every UI language (language menu). */
export const LANG_NAMES: Record<Lang, string> = {
  bg: 'Български',
  en: 'English',
  ru: 'Русский',
}

// Used when neither a saved choice nor the browser language matches.
export const DEFAULT_LANG: Lang = 'bg'

const STORAGE_KEY = 'stu-sweets:lang'

export function isLang(value: unknown): value is Lang {
  return typeof value === 'string' && (SUPPORTED_LANGS as readonly string[]).includes(value)
}

/** First URL segment if it is a supported language, e.g. "/ru/cart" → "ru". */
export function langFromPath(pathname: string): Lang | null {
  const first = pathname.split('/')[1]
  return isLang(first) ? first : null
}

/** Remembers a language the visitor picked explicitly in the switcher. */
export function saveLang(lang: Lang): void {
  try {
    localStorage.setItem(STORAGE_KEY, lang)
  } catch {
    // storage unavailable (private mode, blocked cookies) — not critical
  }
}

function savedLang(): Lang | null {
  try {
    const value = localStorage.getItem(STORAGE_KEY)
    return isLang(value) ? value : null
  } catch {
    return null
  }
}

function browserLang(): Lang | null {
  const candidates = navigator.languages?.length ? navigator.languages : [navigator.language]
  for (const tag of candidates) {
    const primary = tag?.toLowerCase().split('-')[0]
    if (isLang(primary)) return primary
  }
  return null
}

/**
 * Language for a visitor who opened a URL without a language segment:
 * explicit earlier choice → browser language → DEFAULT_LANG.
 */
export function detectLang(): Lang {
  return savedLang() ?? browserLang() ?? DEFAULT_LANG
}
