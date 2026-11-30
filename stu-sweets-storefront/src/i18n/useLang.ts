import { useCallback } from 'react'
import { useParams } from 'react-router'
import { DEFAULT_LANG, isLang, type Lang } from './languages'

/** Current language from the URL (/:lang/...). */
export function useLang(): Lang {
  const { lang } = useParams()
  return isLang(lang) ? lang : DEFAULT_LANG
}

/**
 * Builds a link in the current language: localize('/cart') → '/ru/cart',
 * localize('/') → '/ru'. Use it for every internal <Link to>.
 */
export function useLocalizedPath(): (path: string) => string {
  const lang = useLang()
  return useCallback((path: string) => (path === '/' ? `/${lang}` : `/${lang}${path}`), [lang])
}
