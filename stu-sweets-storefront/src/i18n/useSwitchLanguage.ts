import { useTranslation } from 'react-i18next'
import { useLocation, useNavigate } from 'react-router'
import { saveLang, type Lang } from './languages'
import { useLang } from './useLang'

/**
 * Switch language on the current page: /ru/cart → /bg/cart.
 * Remembers the choice, so a later visit to "/" opens this language.
 */
export function useSwitchLanguage(): (lang: Lang) => void {
  const { i18n } = useTranslation()
  const current = useLang()
  const navigate = useNavigate()
  const { pathname, search, hash } = useLocation()

  return (lang: Lang) => {
    if (lang === current) return
    saveLang(lang)
    void i18n.changeLanguage(lang)
    navigate(pathname.replace(/^\/[^/]+/, `/${lang}`) + search + hash)
  }
}
