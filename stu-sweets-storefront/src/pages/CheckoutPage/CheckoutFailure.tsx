import { useTranslation } from 'react-i18next'
import { Button, ButtonLink } from '@/components/Button/Button'
import Notice from '@/components/Notice/Notice'
import OrderDetails from '@/components/OrderDetails/OrderDetails'
import { useItemDetails } from '@/components/OrderItem/useItemDetails'
import PickupDetails from '@/components/PickupDetails/PickupDetails'
import StatusMessage from '@/components/StatusMessage/StatusMessage'
import { useLocalizedPath } from '@/i18n/useLang'
import { useLocalized } from '@/i18n/useLocalized'
import { CONTACTS } from '@/shared/config/contacts'
import type { CartPickup } from '@/stores/cart.store'
import type { CartItem } from '@/stores/useCartItems'
import s from './CheckoutPage.module.scss'

/**
 * Why POST /orders failed:
 * - network  — no connection / backend unreachable
 * - pickup   — the day filled up or was closed meanwhile
 * - tooMany  — rate limit (5 orders per hour from one IP)
 * - contactUs — the customer can't order on the site (blacklisted) — don't say why
 * - generic  — anything else (product archived meanwhile, server error…)
 */
export type FailureReason = 'network' | 'pickup' | 'tooMany' | 'contactUs' | 'generic'

type Props = {
  reason: FailureReason
  items: CartItem[]
  total: number
  pickup: Partial<CartPickup> | null
  onBack: () => void
}

export default function CheckoutFailure({ reason, items, total, pickup, onBack }: Props) {
  const { t } = useTranslation()
  const l = useLocalized()
  const localize = useLocalizedPath()
  const details = useItemDetails({ description: false, quantity: true, comment: false })

  const text = {
    network: t('checkout.errorNetwork'),
    pickup: t('checkout.errorText'),
    tooMany: t('checkout.errorTooMany', { phone: CONTACTS.phoneDisplay }),
    contactUs: t('checkout.errorContactUs', { phone: CONTACTS.phoneDisplay }),
    generic: t('checkout.errorText'),
  }[reason]

  return (
    <div className={s.outcome}>
      <div role="alert">
        <StatusMessage type="error" title={t('checkout.errorTitle')}>
          <p className={s.statusText}>{text}</p>
        </StatusMessage>
      </div>

      <OrderDetails
        title={t('checkout.orderData')}
        items={items.map((item) => ({
          key: item.line.id,
          product: item.product,
          title: item.product ? l.name(item.product) : l.name(item.line.name),
          details: details(item),
          price: item.unitPrice !== null && !item.problem ? l.price(item.unitPrice * item.line.quantity) : '—',
        }))}
        total={l.price(total)}
      />

      {pickup && <PickupDetails date={pickup.date} time={pickup.time} />}
      {pickup && <Notice>{t('checkout.errorPickupNotice')}</Notice>}

      <div className={s.actions}>
        <Button size="l" fullWidth onClick={onBack}>
          {t('checkout.backToCheckout')}
        </Button>
        <ButtonLink to={localize('/cart')} variant="secondary" size="l" fullWidth>
          {t('checkout.backToCart')}
        </ButtonLink>
      </div>
    </div>
  )
}
