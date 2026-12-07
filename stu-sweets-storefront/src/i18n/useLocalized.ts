import { useMemo } from 'react'
import { formatDate, formatPickupTime, formatPrice } from '@/shared/utils/format'
import { localizedDescription, localizedName } from '@/shared/utils/localized'
import { useLang } from './useLang'

/**
 * API text + number/date formatting in the page language:
 *
 *   const l = useLocalized()
 *   l.name(product)          → "Ванильный Прованс" (nameRu on /ru)
 *   l.description(product)   → description or '' if not filled for this language
 *   l.price(product.price)   → "30 €" / "€30"
 *   l.date('2026-12-12')     → "12 декабря 2026 г."
 *   l.pickupTime('14:00-15:00') → "14:00–15:00"
 */
export function useLocalized() {
  const lang = useLang()
  return useMemo(
    () => ({
      lang,
      name: (entity: Parameters<typeof localizedName>[0]) => localizedName(entity, lang),
      description: (entity: Parameters<typeof localizedDescription>[0]) => localizedDescription(entity, lang),
      price: (value: Parameters<typeof formatPrice>[0]) => formatPrice(value, lang),
      date: (value: string) => formatDate(value, lang),
      pickupTime: formatPickupTime,
    }),
    [lang],
  )
}
