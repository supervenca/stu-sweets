import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import { DEFAULT_LANG, detectLang, langFromPath } from './languages'
import { bg } from './locales/bg'
import { en } from './locales/en'
import { ru } from './locales/ru'

// All translations are bundled (small text files), so no loading backend is needed.
void i18n.use(initReactI18next).init({
  resources: {
    bg: { translation: bg },
    en: { translation: en },
    ru: { translation: ru },
  },
  // Start in the language from the URL so the first render is already correct;
  // LangRoute keeps it in sync on later navigation.
  lng: langFromPath(window.location.pathname) ?? detectLang(),
  fallbackLng: DEFAULT_LANG,
  interpolation: {
    escapeValue: false, // React already escapes rendered strings
  },
})

export default i18n
