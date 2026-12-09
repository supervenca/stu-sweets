import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import { Link, Navigate, useNavigate } from 'react-router'
import LoaderIcon from '@/assets/icons/loader.svg?react'
import { ApiError } from '@/api/httpClient'
import Breadcrumbs from '@/components/Breadcrumbs/Breadcrumbs'
import Checkbox from '@/components/ChoiceControl/Checkbox'
import Container from '@/components/Container/Container'
import LoadError from '@/components/LoadError/LoadError'
import Notice from '@/components/Notice/Notice'
import PickupDetails from '@/components/PickupDetails/PickupDetails'
import TextArea from '@/components/TextArea/TextArea'
import TextField from '@/components/TextField/TextField'
import { useLocalizedPath } from '@/i18n/useLang'
import { useLocalized } from '@/i18n/useLocalized'
import { useCreateOrder } from '@/queries/orders.queries'
import { useAvailablePickupDays } from '@/queries/pickup.queries'
import { useCartStore } from '@/stores/cart.store'
import { useCartItems } from '@/stores/useCartItems'
import CheckoutFailure, { type FailureReason } from './CheckoutFailure'
import s from './CheckoutPage.module.scss'
import EditPickupModal from './EditPickupModal'
import {
  buildOrderPayload,
  isValidEmail,
  isValidPhone,
  mergeComments,
  type ContactForm,
} from './orderPayload'
import OrderSummary from './OrderSummary'

const FORM_ID = 'checkout-form'
const DRAFT_KEY = 'stu-sweets-checkout'
const EMPTY_FORM: ContactForm = { name: '', phone: '', email: '', comment: '' }

type FieldErrors = Partial<Record<keyof ContactForm | 'pickup' | 'consent', string>>

function withoutError(errors: FieldErrors, field: keyof FieldErrors): FieldErrors {
  const next = { ...errors }
  delete next[field]
  return next
}

function readDraft(): ContactForm {
  try {
    return { ...EMPTY_FORM, ...(JSON.parse(sessionStorage.getItem(DRAFT_KEY) ?? '{}') as Partial<ContactForm>) }
  } catch {
    return EMPTY_FORM
  }
}

/** Backend error → which «Ошибка оформления заказа» text to show. */
function failureReason(error: unknown): FailureReason {
  if (!(error instanceof ApiError)) return 'generic'
  if (error.status === 0) return 'network'
  if (error.status === 429) return 'tooMany'
  if (error.status === 403) return 'contactUs'
  if (error.status === 400 && /pickup/i.test(error.message)) return 'pickup'
  return 'generic'
}

export default function CheckoutPage() {
  const { t } = useTranslation()
  const l = useLocalized()
  const localize = useLocalizedPath()
  const navigate = useNavigate()
  const cart = useCartItems()
  const pickup = useCartStore((state) => state.pickup)
  const setPickup = useCartStore((state) => state.setPickup)
  const clearCart = useCartStore((state) => state.clear)
  const pickupDays = useAvailablePickupDays({ enabled: cart.needsPickup })
  const createOrder = useCreateOrder()

  const [form, setForm] = useState<ContactForm>(readDraft)
  const [consent, setConsent] = useState(false)
  const [errors, setErrors] = useState<FieldErrors>({})
  const [editPickupOpen, setEditPickupOpen] = useState(false)
  const [failure, setFailure] = useState<FailureReason | null>(null)
  /** The order went through: the cart is being cleared, don't bounce to the empty cart */
  const [placed, setPlaced] = useState(false)
  const formRef = useRef<HTMLFormElement>(null)

  useEffect(() => {
    if (!placed) sessionStorage.setItem(DRAFT_KEY, JSON.stringify(form))
  }, [form, placed])

  // A saved date that filled up / closed meanwhile → shown right away, not only on submit.
  const pickupGone = Boolean(cart.needsPickup && pickup.date && pickupDays.days && !pickupDays.days.has(pickup.date))
  const pickupError = errors.pickup ?? (pickupGone ? t('pickup.dateUnavailable') : undefined)

  if (cart.lines.length === 0 && !placed) return <Navigate to={localize('/cart')} replace />

  function update(field: keyof ContactForm, value: string) {
    setForm((current) => ({ ...current, [field]: value }))
    setErrors((current) => withoutError(current, field))
  }

  function validate(): FieldErrors {
    const next: FieldErrors = {}
    if (!form.name.trim()) next.name = t('checkout.nameRequired')
    if (!form.phone.trim()) next.phone = t('checkout.phoneRequired')
    else if (!isValidPhone(form.phone)) next.phone = t('checkout.phoneInvalid')
    if (!form.email.trim()) next.email = t('checkout.emailRequired')
    else if (!isValidEmail(form.email)) next.email = t('checkout.emailInvalid')
    if (cart.needsPickup) {
      if (!pickup.date || !pickup.time) next.pickup = t('checkout.pickupRequired')
      else if (pickupGone) next.pickup = t('pickup.dateUnavailable')
    }
    if (!consent) next.consent = t('checkout.consentRequired')
    return next
  }

  function focusFirstError() {
    requestAnimationFrame(() => {
      const field = formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')
      field?.focus({ preventScroll: true })
      field?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    })
  }

  function submit(event: FormEvent) {
    event.preventDefault()
    if (createOrder.isPending || cart.hasProblems) return
    const next = validate()
    setErrors(next)
    if (Object.keys(next).length > 0) {
      focusFirstError()
      return
    }

    const comment = mergeComments(
      form.comment,
      cart.items.map((item) => ({
        name: [
          item.product ? l.name(item.product) : l.name(item.line.name),
          item.line.cake && `(${t(`cakeSizes.${item.line.cake.size}`)})`,
        ]
          .filter(Boolean)
          .join(' '),
        comment: item.line.comment,
      })),
      t('checkout.itemComments'),
    )
    const payload = buildOrderPayload({ form, items: cart.items, pickup, needsPickup: cart.needsPickup, comment })

    createOrder.mutate(payload, {
      onSuccess: (order) => {
        setPlaced(true)
        sessionStorage.removeItem(DRAFT_KEY)
        navigate(localize(`/order/${order.publicToken}`), { replace: true })
        clearCart()
      },
      onError: (error) => {
        // Field errors from the API (the form checks the same rules, so this is rare)
        if (error instanceof ApiError && error.status === 400 && error.details) {
          const fields: FieldErrors = {}
          if (error.details.customerName) fields.name = t('checkout.nameRequired')
          if (error.details.customerPhone) fields.phone = t('checkout.phoneInvalid')
          if (error.details.customerEmail) fields.email = t('checkout.emailInvalid')
          if (Object.keys(fields).length > 0) {
            setErrors(fields)
            focusFirstError()
            return
          }
        }
        // A product may have been archived meanwhile → the cart shows which one.
        void cart.refetch()
        setFailure(failureReason(error))
        window.scrollTo({ top: 0 })
      },
    })
  }

  const showPickup = cart.needsPickup ? pickup : null

  return (
    <Container className={s.page}>
      <Breadcrumbs items={[{ label: t('cart.title'), to: '/cart' }, { label: t('checkout.title') }]} />

      {cart.isError && cart.items.length === 0 ? (
        <LoadError onRetry={() => void cart.refetch()} />
      ) : cart.isPending || placed ? (
        <p className={s.loading} role="status">
          <LoaderIcon className={s.spinner} aria-hidden />
          {t('common.loading')}
        </p>
      ) : failure ? (
        <CheckoutFailure
          reason={failure}
          items={cart.items}
          total={cart.total}
          pickup={showPickup}
          onBack={() => {
            setFailure(null)
            window.scrollTo({ top: 0 })
          }}
        />
      ) : (
        <>
          <h1 className={s.title}>{t('checkout.title')}</h1>
          <div className={s.layout}>
            <form id={FORM_ID} ref={formRef} className={s.form} onSubmit={submit} noValidate>
              {cart.hasProblems && (
                <Notice role="alert">
                  {t('cart.fixProblems')} <Link to={localize('/cart')}>{t('checkout.backToCart')}</Link>
                </Notice>
              )}

              <section className={s.section} aria-labelledby="contacts-title">
                <h2 id="contacts-title" className={s.sectionTitle}>
                  {t('checkout.contactDetails')}
                </h2>
                <TextField
                  label={t('checkout.name')}
                  required
                  value={form.name}
                  onChange={(event) => update('name', event.target.value)}
                  placeholder={t('checkout.namePlaceholder')}
                  autoComplete="name"
                  maxLength={100}
                  error={errors.name}
                />
                <TextField
                  label={t('checkout.phone')}
                  required
                  type="tel"
                  inputMode="tel"
                  value={form.phone}
                  onChange={(event) => update('phone', event.target.value)}
                  placeholder={t('checkout.phonePlaceholder')}
                  autoComplete="tel"
                  maxLength={30}
                  error={errors.phone}
                />
                <TextField
                  label={t('checkout.email')}
                  required
                  type="email"
                  value={form.email}
                  onChange={(event) => update('email', event.target.value)}
                  placeholder={t('checkout.emailPlaceholder')}
                  autoComplete="email"
                  maxLength={254}
                  error={errors.email}
                />
                <TextArea
                  label={t('checkout.comment')}
                  hint={t('common.optional')}
                  value={form.comment}
                  onChange={(event) => update('comment', event.target.value)}
                  placeholder={t('product.commentPlaceholder')}
                  maxLength={1000}
                />
              </section>

              {cart.needsPickup && (
                <section className={s.section} aria-labelledby="pickup-title">
                  <h2 id="pickup-title" className={s.sectionTitle}>
                    {t('cart.pickup')}
                  </h2>
                  <PickupDetails
                    date={pickup.date}
                    time={pickup.time}
                    error={pickupError}
                    onChange={() => setEditPickupOpen(true)}
                  />
                </section>
              )}

              <section className={`${s.section} ${s.payment}`} aria-labelledby="payment-title">
                <h2 id="payment-title" className={s.sectionTitle}>
                  {t('checkout.payment')}
                </h2>
                <p className={s.muted}>{t('checkout.paymentHint')}</p>
                <div className={s.consent}>
                  <Checkbox
                    checked={consent}
                    onChange={(event) => {
                      setConsent(event.target.checked)
                      setErrors((current) => withoutError(current, 'consent'))
                    }}
                    aria-invalid={errors.consent ? true : undefined}
                    aria-describedby={errors.consent ? 'consent-error' : undefined}
                    label={
                      <Trans
                        i18nKey="checkout.consent"
                        components={{
                          // New tab: the form stays as it is
                          terms: <Link to={localize('/terms')} target="_blank" rel="noopener" className={s.inlineLink} />,
                          privacy: <Link to={localize('/privacy')} target="_blank" rel="noopener" className={s.inlineLink} />,
                        }}
                      />
                    }
                  />
                  {errors.consent && (
                    <p id="consent-error" className={s.error}>
                      {errors.consent}
                    </p>
                  )}
                </div>
              </section>
            </form>

            <OrderSummary
              items={cart.items}
              count={cart.count}
              total={cart.total}
              // a date that is no longer available is shown (with the error) only in «Самовывоз»
              pickup={pickupGone ? null : showPickup}
              formId={FORM_ID}
              submitting={createOrder.isPending}
            />
          </div>
        </>
      )}

      <EditPickupModal
        open={editPickupOpen}
        value={pickup}
        onClose={() => setEditPickupOpen(false)}
        onSave={(value) => {
          setPickup(value)
          setErrors((current) => withoutError(current, 'pickup'))
          setEditPickupOpen(false)
        }}
      />
    </Container>
  )
}
