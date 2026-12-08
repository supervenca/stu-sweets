import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router'
import LoaderIcon from '@/assets/icons/loader.svg?react'
import AddOns from '@/components/AddOns/AddOns'
import Breadcrumbs from '@/components/Breadcrumbs/Breadcrumbs'
import { Button, ButtonLink } from '@/components/Button/Button'
import Container from '@/components/Container/Container'
import LoadError from '@/components/LoadError/LoadError'
import Modal, { ModalActions } from '@/components/Modal/Modal'
import PickupFields, { type PickupErrors } from '@/components/PickupFields/PickupFields'
import { useLocalizedPath } from '@/i18n/useLang'
import { useLocalized } from '@/i18n/useLocalized'
import { useAvailablePickupDays } from '@/queries/pickup.queries'
import { useCartStore } from '@/stores/cart.store'
import { useCartItems, type CartItem } from '@/stores/useCartItems'
import CartItemCard from './CartItemCard'
import s from './CartPage.module.scss'


export default function CartPage() {
  const { t } = useTranslation()
  const l = useLocalized()
  const localize = useLocalizedPath()
  const navigate = useNavigate()
  const cart = useCartItems()
  const pickup = useCartStore((state) => state.pickup)
  const setPickup = useCartStore((state) => state.setPickup)
  const removeLine = useCartStore((state) => state.removeLine)
  const pickupDays = useAvailablePickupDays({ enabled: cart.needsPickup })
  const pickupRef = useRef<HTMLElement>(null)

  const [toRemove, setToRemove] = useState<CartItem | null>(null)
  const [pickupErrors, setPickupErrors] = useState<PickupErrors>({})
  const [showProblems, setShowProblems] = useState(false)


  const lastSubCategoryId = [...cart.items].reverse().find((item) => item.product?.subCategoryId)?.product?.subCategoryId
  const continuePath = localize(lastSubCategoryId ? `/catalog/${lastSubCategoryId}` : '/')

  function toCheckout() {
    if (cart.hasProblems) {
      setShowProblems(true)
      return
    }
    if (cart.needsPickup) {
      const errors: PickupErrors = {}
      if (!pickup.date) errors.date = t('pickup.dateRequired')
      else if (pickupDays.days && !pickupDays.days.has(pickup.date)) errors.date = t('pickup.dateUnavailable')
      if (!pickup.time) errors.time = t('pickup.timeRequired')
      setPickupErrors(errors)
      if (Object.keys(errors).length > 0) {
        pickupRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
        requestAnimationFrame(() => pickupRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus({ preventScroll: true }))
        return
      }
    }
    navigate(localize('/checkout'))
  }

  const empty = cart.lines.length === 0

  return (
    <Container className={s.page}>
      <div className={s.main}>
        <Breadcrumbs items={[{ label: t('cart.title') }]} />
        <h1 className={s.title}>{t('cart.title')}</h1>

        {empty ? (
          <div className={s.empty}>
            <p className={s.emptyTitle}>{t('cart.empty')}</p>
            <p className={s.muted}>{t('cart.emptyHint')}</p>
            <ButtonLink to={localize('/')} size="l" className={s.emptyButton}>
              {t('common.toHome')}
            </ButtonLink>
          </div>
        ) : cart.isError && cart.items.length === 0 ? (
          <LoadError onRetry={() => void cart.refetch()} />
        ) : cart.isPending ? (
          <p className={s.loading} role="status">
            <LoaderIcon className={s.spinner} aria-hidden />
            {t('common.loading')}
          </p>
        ) : (
          <div className={s.layout}>
            <div className={s.content}>
              <p className={s.muted}>{t('cart.itemsInCart', { count: cart.count })}</p>

              {cart.items.map((item) => (
                <CartItemCard key={item.line.id} item={item} onRemove={setToRemove} />
              ))}

              {cart.needsPickup && (
                <section ref={pickupRef} className={s.box} aria-labelledby="pickup-title">
                  <h2 id="pickup-title" className={s.boxTitle}>
                    {t('cart.pickup')}
                  </h2>
                  <p className={s.muted}>{t('cart.pickupHint')}</p>
                  <PickupFields
                    className={s.pickupFields}
                    value={pickup}
                    onChange={(value) => {
                      setPickup(value)
                      setPickupErrors({})
                    }}
                    errors={pickupErrors}
                  />
                  <p className={s.address}>{t('contacts.pickupAddress')}</p>
                </section>
              )}

              <ButtonLink to={continuePath} variant="secondary" size="l" fullWidth>
                {t('common.continueShopping')}
              </ButtonLink>
            </div>

            <aside className={`${s.box} ${s.summary}`} aria-labelledby="summary-title">
              <h2 id="summary-title" className={s.boxTitle}>
                {t('cart.summaryTitle')}
              </h2>
              <dl className={s.rows}>
                <div className={s.row}>
                  <dt>{t('cart.items', { count: cart.count })}</dt>
                  <dd>{l.price(cart.total)}</dd>
                </div>
                <div className={s.row}>
                  <dt>{t('cart.pickup')}</dt>
                  <dd>{l.price(0)}</dd>
                </div>
                <div className={`${s.row} ${s.totalRow}`}>
                  <dt>{t('cart.total')}</dt>
                  <dd>{l.price(cart.total)}</dd>
                </div>
              </dl>
              {showProblems && cart.hasProblems && (
                <p className={s.problem} role="alert">
                  {t('cart.fixProblems')}
                </p>
              )}
              <Button size="l" fullWidth onClick={toCheckout}>
                {t('cart.toCheckout')}
              </Button>
              <p className={s.hint}>{t('cart.nextStepHint')}</p>
            </aside>
          </div>
        )}
      </div>

      <AddOns confirm={false} />

      <Modal open={toRemove !== null} onClose={() => setToRemove(null)} title={t('cart.removeQuestion')}>
        <ModalActions>
          <Button variant="secondary" onClick={() => setToRemove(null)}>
            {t('common.cancel')}
          </Button>
          <Button
            onClick={() => {
              if (toRemove) removeLine(toRemove.line.id)
              setToRemove(null)
            }}
          >
            {t('common.remove')}
          </Button>
        </ModalActions>
      </Modal>
    </Container>
  )
}
