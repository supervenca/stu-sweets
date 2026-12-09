import { useTranslation } from 'react-i18next'
import { Button } from '@/components/Button/Button'
import OrderItem from '@/components/OrderItem/OrderItem'
import { useItemDetails } from '@/components/OrderItem/useItemDetails'
import { useLocalized } from '@/i18n/useLocalized'
import type { CartPickup } from '@/stores/cart.store'
import type { CartItem } from '@/stores/useCartItems'
import s from './CheckoutPage.module.scss'

type Props = {
  items: CartItem[]
  count: number
  total: number
  /** Shown only if the order has a pickup item and both are chosen */
  pickup: Partial<CartPickup> | null
  formId: string
  submitting: boolean
}

export default function OrderSummary({ items, count, total, pickup, formId, submitting }: Props) {
  const { t } = useTranslation()
  const l = useLocalized()
  const details = useItemDetails({ description: false, quantity: true, comment: false })

  return (
    <aside className={`${s.box} ${s.summary}`} aria-labelledby="summary-title">
      <h2 id="summary-title" className={s.boxTitle}>
        {t('cart.summaryTitle')}
      </h2>

      <ul className={s.cards}>
        {items.map((item) => (
          <li key={item.line.id}>
            <OrderItem
              product={item.product}
              title={item.product ? l.name(item.product) : l.name(item.line.name)}
              details={details(item)}
              price={item.unitPrice !== null && !item.problem ? l.price(item.unitPrice * item.line.quantity) : '—'}
            />
          </li>
        ))}
      </ul>

      {pickup?.date && pickup.time && (
        <div className={s.pickupSlot}>
          <p className={s.pickupSlotDate}>{t('checkout.pickupSlotDate', { date: l.date(pickup.date) })}</p>
          <p className={s.pickupSlotTime}>{t('checkout.pickupSlotTime', { time: l.pickupTime(pickup.time) })}</p>
        </div>
      )}

      <dl className={s.rows}>
        <div className={s.row}>
          <dt>{t('cart.items', { count })}</dt>
          <dd>{l.price(total)}</dd>
        </div>
        <div className={s.row}>
          <dt>{t('cart.pickup')}</dt>
          <dd>{l.price(0)}</dd>
        </div>
        <div className={`${s.row} ${s.totalRow}`}>
          <dt>{t('cart.total')}</dt>
          <dd>{l.price(total)}</dd>
        </div>
      </dl>

      <Button type="submit" form={formId} size="l" fullWidth loading={submitting}>
        {t('checkout.submit')}
      </Button>
    </aside>
  )
}
