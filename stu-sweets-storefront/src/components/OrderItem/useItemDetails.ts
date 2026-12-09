import { useTranslation } from 'react-i18next'
import { useLocalized } from '@/i18n/useLocalized'
import type { CartItem } from '@/stores/useCartItems'
import type { CakeColorOption, CakeFlavorOption, CakeSize, PublicOrder } from '@/types/api.types'

type DetailOptions = {
  /** Non-cakes: show the product description (cart, «Товар добавлен») */
  description?: boolean
  /** «Количество: 2» line (checkout and order summaries, as in the design's Order Item / Add-on) */
  quantity?: boolean
  /** «Комментарий: …» from the product page */
  comment?: boolean
}

type CakeDetails = {
  size: CakeSize | null
  flavor?: CakeFlavorOption | null
  color?: CakeColorOption | null
  message?: string | null
  messageColor?: CakeColorOption | null
}

function useLines() {
  const { t } = useTranslation()
  const l = useLocalized()

  return function cakeLines(cake: CakeDetails): string[] {
    const lines = [
      [
        cake.size && t('cart.size', { value: t(`cakeSizes.${cake.size}`) }),
        cake.flavor && t('cart.flavor', { value: l.name(cake.flavor) }),
        cake.color && t('cart.color', { value: l.name(cake.color) }),
      ]
        .filter(Boolean)
        .join(' · '),
    ]
    if (cake.message) {
      lines.push(
        [
          t('cart.inscription', { value: cake.message }),
          cake.messageColor && t('cart.color', { value: l.name(cake.messageColor) }),
        ]
          .filter(Boolean)
          .join(' · '),
      )
    }
    return lines.filter(Boolean)
  }
}

/**
 * Chosen options of a cart line as text lines, e.g.
 *   «Размер: 16 кусков · Начинка: Ваниль · Цвет: Пудровый»
 *   «Надпись: С днём рождения! · Цвет: Белый»
 *   «Сертификат: да»
 *   «Комментарий: …»
 */
export function useItemDetails({ description = true, quantity = false, comment = true }: DetailOptions = {}) {
  const { t } = useTranslation()
  const l = useLocalized()
  const cakeLines = useLines()

  return (item: Pick<CartItem, 'line' | 'product' | 'flavor' | 'color' | 'messageColor'>): string[] => {
    const { line } = item
    const lines: string[] = []
    if (description && !line.cake && item.product) {
      const text = l.description(item.product)
      if (text) lines.push(text)
    }
    if (line.cake) {
      lines.push(...cakeLines({ ...line.cake, flavor: item.flavor, color: item.color, messageColor: item.messageColor }))
    }
    if (line.certificate) lines.push(t('cart.certificate', { value: t('common.yes').toLocaleLowerCase() }))
    if (quantity) lines.push(t('cart.quantity', { value: line.quantity }))
    if (comment && line.comment) lines.push(t('cart.comment', { value: line.comment }))
    return lines
  }
}

/** The same lines for an item of a placed order (snapshot of the options, saved with all translations). */
export function useOrderItemDetails() {
  const { t } = useTranslation()
  const cakeLines = useLines()

  return (item: PublicOrder['items'][number]): string[] => {
    const lines = item.cakeConfig ? cakeLines(item.cakeConfig) : []
    if (item.certificate) lines.push(t('cart.certificate', { value: t('common.yes').toLocaleLowerCase() }))
    lines.push(t('cart.quantity', { value: item.quantity }))
    return lines
  }
}
