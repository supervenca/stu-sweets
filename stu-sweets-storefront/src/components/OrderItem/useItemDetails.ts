import { useTranslation } from 'react-i18next'
import { useLocalized } from '@/i18n/useLocalized'
import type { CartItem } from '@/stores/useCartItems'

/**
 * Chosen options of a cart line as text lines (a non-cake shows its description instead), e.g.
 *   «Размер: 16 кусков · Начинка: Ваниль · Цвет: Пудровый»
 *   «Надпись: С днём рождения! · Цвет: Белый»
 *   «Сертификат: да»
 *   «Комментарий: …»
 */
export function useItemDetails() {
  const { t } = useTranslation()
  const l = useLocalized()

  return (item: Pick<CartItem, 'line' | 'product' | 'flavor' | 'color' | 'messageColor'>): string[] => {
    const { line } = item
    const lines: string[] = []
    if (!line.cake && item.product) {
      const description = l.description(item.product)
      if (description) lines.push(description)
    }
    if (line.cake) {
      lines.push(
        [
          t('cart.size', { value: t(`cakeSizes.${line.cake.size}`) }),
          item.flavor && t('cart.flavor', { value: l.name(item.flavor) }),
          item.color && t('cart.color', { value: l.name(item.color) }),
        ]
          .filter(Boolean)
          .join(' · '),
      )
      if (line.cake.message) {
        lines.push(
          [
            t('cart.inscription', { value: line.cake.message }),
            item.messageColor && t('cart.color', { value: l.name(item.messageColor) }),
          ]
            .filter(Boolean)
            .join(' · '),
        )
      }
    }
    if (line.certificate) lines.push(t('cart.certificate', { value: t('common.yes').toLocaleLowerCase() }))
    if (line.comment) lines.push(t('cart.comment', { value: line.comment }))
    return lines
  }
}
