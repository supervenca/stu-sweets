import { useTranslation } from 'react-i18next'
import { useLocation, useNavigate } from 'react-router'
import { SUPPORTED_LANGS, saveLang, type Lang } from '@/i18n/languages'
import { useLang } from '@/i18n/useLang'
import s from './LanguageSwitcher.module.scss'

// TEMPORARY look: plain buttons. The real one is a dropdown
// (UI Kit → "Dropdown / Language") — restyle once its specs are exported.
export default function LanguageSwitcher() {
  const { t, i18n } = useTranslation()
  const current = useLang()
  const navigate = useNavigate()
  const { pathname, search, hash } = useLocation()

  function switchTo(lang: Lang) {
    if (lang === current) return
    saveLang(lang)
    void i18n.changeLanguage(lang)
    // Same page, new language: replace only the first URL segment.
    navigate(pathname.replace(/^\/[^/]+/, `/${lang}`) + search + hash)
  }

  return (
    <div className={s.switcher} role="group" aria-label={t('header.language')}>
      {SUPPORTED_LANGS.map((lang) => (
        <button
          key={lang}
          type="button"
          className={lang === current ? `${s.option} ${s.active}` : s.option}
          aria-pressed={lang === current}
          onClick={() => switchTo(lang)}
        >
          {lang.toUpperCase()}
        </button>
      ))}
    </div>
  )
}
