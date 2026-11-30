// Typed translation keys: t('cart.title') autocompletes, a typo fails the build.
import 'i18next'
import type { ru } from './locales/ru'

declare module 'i18next' {
  interface CustomTypeOptions {
    defaultNS: 'translation'
    resources: {
      translation: typeof ru
    }
  }
}
