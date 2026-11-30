import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { Navigate, Outlet, useLocation, useParams } from 'react-router'
import { detectLang, isLang } from '@/i18n/languages'

/**
 * Wraps every /:lang/* route.
 * - Unknown first segment (e.g. "/cart") → redirect to the same path with a
 *   detected language ("/ru/cart").
 * - Known language → keep i18next and <html lang> in sync with the URL.
 */
export default function LangRoute() {
  const { lang } = useParams()
  const location = useLocation()
  const { i18n } = useTranslation()
  const valid = isLang(lang)

  useEffect(() => {
    if (!valid) return
    if (i18n.language !== lang) void i18n.changeLanguage(lang)
    document.documentElement.lang = lang
  }, [valid, lang, i18n])

  if (!valid) {
    const { pathname, search, hash } = location
    return <Navigate to={`/${detectLang()}${pathname}${search}${hash}`} replace />
  }

  return <Outlet />
}
