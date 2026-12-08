import type { Lang } from '@/i18n/languages'
import type { DecimalString } from '@/types/api.types'

// Number/date formatting per page language. In components use the bound
// versions from `useLocalized()` (i18n/useLocalized.ts).

// Locale used for number/date formatting. en-GB: "€30", "12 December 2026".
export const LOCALE: Record<Lang, string> = { bg: 'bg-BG', en: 'en-GB', ru: 'ru-RU' }

/** API Decimal ("30" / "30.5") → number; null/empty → null */
export function toPrice(value: DecimalString | number | null | undefined): number | null {
  if (value === null || value === undefined || value === '') return null
  const n = Number(value)
  return Number.isFinite(n) ? n : null
}

/**
 * 30 → "30 €" (bg, ru) / "€30" (en); 30.5 → "30,50 €" / "€30.50".
 * Whole amounts are shown without cents, as in the design.
 */
export function formatPrice(value: DecimalString | number, lang: Lang): string {
  const amount = toPrice(value) ?? 0
  const whole = Number.isInteger(amount)
  return new Intl.NumberFormat(LOCALE[lang], {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: whole ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amount)
}

/**
 * Calendar day → "12 сентября 2026" / "12 септември 2026 г." / "12 December 2026".
 * Accepts "YYYY-MM-DD" (pickup calendar) or an ISO date-time (order pickup date);
 * the date is read in UTC so the day never shifts with the visitor's time zone.
 */
export function formatDate(value: string, lang: Lang): string {
  const iso = value.length === 10 ? `${value}T00:00:00.000Z` : value
  return (
    new Intl.DateTimeFormat(LOCALE[lang], {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      timeZone: 'UTC',
    })
      .format(new Date(iso))
      // ru/bg add " г." after the year; the design writes just "12 сентября 2026"
      .replace(/\s+г\.$/, '')
  )
}

/** "14:00-15:00" (API) → "14:00–15:00" (en dash, as in the design; word joiners keep it on one line) */
export function formatPickupTime(value: string): string {
  return value.replace('-', '\u2060–\u2060')
}
