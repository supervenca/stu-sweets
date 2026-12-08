import { useTranslation } from 'react-i18next'
import { Button, ButtonLink } from '@/components/Button/Button'
import OrderItem from '@/components/OrderItem/OrderItem'
import { useItemDetails } from '@/components/OrderItem/useItemDetails'
import QuantityStepper from '@/components/QuantityStepper/QuantityStepper'
import { useLocalizedPath } from '@/i18n/useLang'
import { useLocalized } from '@/i18n/useLocalized'
import { useCartStore } from '@/stores/cart.store'
import type { CartItem } from '@/stores/useCartItems'
import s from './CartPage.module.scss'

type Props = {
  item: CartItem
  onRemove: (item: CartItem) => void
}

export default function CartItemCard({ item, onRemove }: Props) {
  const { t } = useTranslation()
  const l = useLocalized()
  const localize = useLocalizedPath()
  const details = useItemDetails()
  const setQuantity = useCartStore((state) => state.setQuantity)

  const { line, product, unitPrice, problem } = item
  const name = l.name(product ?? line.name)
  const productPath = `/product/${line.productId}`

  return (
    <article className={s.item} aria-label={name}>
      <OrderItem
        product={product}
        title={name}
        to={product ? localize(productPath) : undefined}
        details={details(item)}
        price={unitPrice !== null && !problem ? l.price(unitPrice * line.quantity) : '—'}
      >
        {problem && (
          <p className={s.problem} role="status">
            {t(problem === 'unavailable' ? 'cart.unavailable' : 'cart.optionsChanged')}
          </p>
        )}
      </OrderItem>

      <div className={s.itemActions}>
        <QuantityStepper
          value={line.quantity}
          onChange={(quantity) => setQuantity(line.id, quantity)}
          disabled={problem === 'unavailable'}
          itemLabel={name}
        />
        <Button variant="tertiary" onClick={() => onRemove(item)} aria-label={t('cart.removeItem', { name })}>
          {t('common.remove')}
        </Button>
      </div>

      {line.cake && product && (
        <ButtonLink
          variant="secondary"
          className={s.edit}
          to={`${localize(productPath)}?edit=${encodeURIComponent(line.id)}`}
        >
          {t('cart.editOptions')}
        </ButtonLink>
      )}
    </article>
  )
}
