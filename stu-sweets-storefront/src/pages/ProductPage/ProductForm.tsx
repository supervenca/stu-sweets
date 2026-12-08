import { useRef, useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router'
import InfoCircleIcon from '@/assets/icons/info-circle.svg?react'
import AddedToCartModal from '@/components/AddedToCartModal/AddedToCartModal'
import { Button, ButtonLink } from '@/components/Button/Button'
import Checkbox from '@/components/ChoiceControl/Checkbox'
import Radio from '@/components/ChoiceControl/Radio'
import Modal, { ModalActions } from '@/components/Modal/Modal'
import OptionChip from '@/components/OptionChip/OptionChip'
import PickupFields, { type PickupErrors } from '@/components/PickupFields/PickupFields'
import TextArea from '@/components/TextArea/TextArea'
import TextField from '@/components/TextField/TextField'
import { useLocalizedPath } from '@/i18n/useLang'
import { useLocalized } from '@/i18n/useLocalized'
import { useAvailablePickupDays } from '@/queries/pickup.queries'
import { offeredSizes } from '@/shared/utils/cakeSize'
import { toPrice } from '@/shared/utils/format'
import { useCartStore, type CartLine, type CartPickup, type NewCartLine } from '@/stores/cart.store'
import { resolveCartLine, useCartItems, type CartItem } from '@/stores/useCartItems'
import type { CakeConfig, CakeSize, Product } from '@/types/api.types'
import ColorOptions from './ColorOptions'
import SizeGuideModal from './SizeGuideModal'
import s from './ProductPage.module.scss'

type Props = {
  product: Product
  config: CakeConfig | null
  editLine?: CartLine
}

type Errors = PickupErrors & { message?: string }

/** Another cake in the cart is for another day/time (the API takes one pickup per order) */
type Conflict =
  | { kind: 'date'; date: string }
  | { kind: 'time'; date: string; cartTime: string; newTime: string; line: Omit<NewCartLine, 'quantity'> }

export default function ProductForm({ product, config, editLine }: Props) {
  const { t } = useTranslation()
  const l = useLocalized()
  const localize = useLocalizedPath()
  const navigate = useNavigate()
  const formRef = useRef<HTMLFormElement>(null)

  const isCake = Boolean(product.category?.requiresCakeOptions)
  const needsPickup = Boolean(product.category?.requiresPickupSlot)
  const sizes = config ? offeredSizes(config) : []
  // A cake can be ordered once the admin has set at least one size price, filling and color.
  const orderable = !isCake || Boolean(config && sizes.length > 0 && config.flavor.length > 0 && config.color.length > 0)
  const canInscribe = Boolean(config && config.messageColor.length > 0)

  const cartPickup = useCartStore((state) => state.pickup)
  const setCartPickup = useCartStore((state) => state.setPickup)
  const addLine = useCartStore((state) => state.addLine)
  const updateLine = useCartStore((state) => state.updateLine)
  const cart = useCartItems()
  const pickupDays = useAvailablePickupDays({ enabled: needsPickup })

  // Customer's choices; null = not touched yet → the first option is used (as in the design: preselected chips).
  const cake = editLine?.cake
  const [size, setSize] = useState<CakeSize | null>(cake?.size ?? null)
  const [flavorId, setFlavorId] = useState<string | null>(cake?.flavorId ?? null)
  const [colorId, setColorId] = useState<string | null>(cake?.colorId ?? null)
  const [withMessage, setWithMessage] = useState(Boolean(cake?.message))
  const [message, setMessage] = useState(cake?.message ?? '')
  const [messageColorId, setMessageColorId] = useState<string | null>(cake?.messageColorId ?? null)
  const [certificate, setCertificate] = useState(editLine?.certificate ?? false)
  const [comment, setComment] = useState(editLine?.comment ?? '')
  // Pickup starts from the order's date/time in the cart (one per order).
  const [pickupInput, setPickupInput] = useState<Partial<CartPickup> | null>(null)
  const pickup = pickupInput ?? cartPickup

  const [errors, setErrors] = useState<Errors>({})
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false)
  const [added, setAdded] = useState<CartItem | null>(null)
  const [conflict, setConflict] = useState<Conflict | null>(null)

  const pick = <T extends { id: string }>(id: string | null, options: T[] = []) =>
    options.find((o) => o.id === id)?.id ?? options[0]?.id ?? null
  const chosenSize = sizes.find((o) => o.size === size)?.size ?? sizes[0]?.size ?? null
  const chosenFlavor = pick(flavorId, config?.flavor)
  const chosenColor = pick(colorId, config?.color)
  const chosenMessageColor = pick(messageColorId, config?.messageColor)
  const price = isCake ? (sizes.find((o) => o.size === chosenSize)?.price ?? null) : toPrice(product.price)

  function buildLine(): Omit<NewCartLine, 'quantity'> {
    const text = message.trim()
    return {
      productId: product.id,
      name: { nameBg: product.nameBg, nameEn: product.nameEn, nameRu: product.nameRu },
      cake: isCake
        ? {
            size: chosenSize!,
            flavorId: chosenFlavor!,
            colorId: chosenColor!,
            ...(canInscribe && withMessage && text ? { message: text, messageColorId: chosenMessageColor! } : {}),
          }
        : undefined,
      certificate: isCake && certificate ? true : undefined,
      comment: comment.trim() || undefined,
    }
  }

  function commit(line: Omit<NewCartLine, 'quantity'>) {
    if (editLine) {
      updateLine(editLine.id, line)
      navigate(localize('/cart'))
      return
    }
    const id = addLine(line)
    setAdded(resolveCartLine({ ...line, id, quantity: 1 }, product, config))
  }

  function validate(): Errors {
    const next: Errors = {}
    if (isCake && canInscribe && withMessage && !message.trim()) next.message = t('product.inscriptionRequired')
    if (needsPickup) {
      if (!pickup.date) next.date = t('pickup.dateRequired')
      else if (pickupDays.days && !pickupDays.days.has(pickup.date)) next.date = t('pickup.dateUnavailable')
      if (!pickup.time) next.time = t('pickup.timeRequired')
    }
    return next
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault()
    if (!orderable || price === null) return

    const next = validate()
    setErrors(next)
    if (Object.keys(next).length > 0) {
      // after the errors render: focus the first invalid field
      requestAnimationFrame(() => formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus())
      return
    }

    const line = buildLine()
    if (needsPickup) {
      const date = pickup.date!
      const time = pickup.time!
      // Other cakes already in the cart for a still valid day → the order's day/time is fixed by them.
      const otherCakes = cart.items.some((item) => item.requiresPickup && !item.problem && item.line.id !== editLine?.id)
      const cartDayValid = Boolean(cartPickup.date && pickupDays.days?.has(cartPickup.date))
      if (otherCakes && cartDayValid) {
        if (cartPickup.date !== date) {
          setConflict({ kind: 'date', date: cartPickup.date! })
          return
        }
        if (cartPickup.time && cartPickup.time !== time) {
          setConflict({ kind: 'time', date, cartTime: cartPickup.time, newTime: time, line })
          return
        }
      }
      setCartPickup({ date, time })
    }
    commit(line)
  }

  function keepTime(time: string) {
    if (conflict?.kind !== 'time') return
    setCartPickup({ date: conflict.date, time })
    setPickupInput({ date: conflict.date, time })
    commit(conflict.line)
    setConflict(null)
  }

  return (
    <>
      <form ref={formRef} className={s.config} onSubmit={onSubmit} noValidate>
        <section className={s.about}>
          <h1 className={s.title}>{l.name(product)}</h1>
          <p className={s.price}>
            {isCake ? t('common.priceFrom', { price: l.price(product.price) }) : l.price(product.price)}
          </p>
          {l.description(product) && <p className={s.description}>{l.description(product)}</p>}
        </section>

        {isCake && !orderable && (
          <p className={s.notice} role="status">
            <InfoCircleIcon className={s.noticeIcon} aria-hidden />
            {t('product.notAvailable')}
          </p>
        )}

        {isCake && orderable && config && (
          <>
            <section className={s.section} aria-labelledby="size-and-flavor">
              <h2 id="size-and-flavor" className={s.sectionTitle}>
                {t('product.sizeAndFlavor')}
              </h2>

              <div className={s.field}>
                <div className={s.fieldHeader}>
                  <span id="size-label" className={s.label}>
                    {t('product.size')}
                  </span>
                  <Button variant="tertiary" icon={<InfoCircleIcon />} onClick={() => setSizeGuideOpen(true)}>
                    {t('product.sizeGuideLink')}
                  </Button>
                </div>
                <div className={s.chips} role="radiogroup" aria-labelledby="size-label">
                  {sizes.map((option) => (
                    <OptionChip
                      key={option.size}
                      name="size"
                      value={option.size}
                      label={t(`cakeSizes.${option.size}`)}
                      checked={option.size === chosenSize}
                      onChange={() => setSize(option.size)}
                    />
                  ))}
                </div>
              </div>

              <div className={s.field}>
                <span id="flavor-label" className={s.label}>
                  {t('product.flavor')}
                </span>
                <div className={s.chips} role="radiogroup" aria-labelledby="flavor-label">
                  {config.flavor.map((option) => (
                    <OptionChip
                      key={option.id}
                      name="flavor"
                      value={option.id}
                      label={l.name(option)}
                      checked={option.id === chosenFlavor}
                      onChange={() => setFlavorId(option.id)}
                    />
                  ))}
                </div>
              </div>
            </section>

            <section className={s.section} aria-labelledby="decoration">
              <h2 id="decoration" className={s.sectionTitle}>
                {t('product.decoration')}
              </h2>

              <ColorOptions
                name="color"
                legend={t('product.cakeColor')}
                options={config.color}
                value={chosenColor}
                onChange={setColorId}
              />

              {canInscribe && (
                <div className={s.inscription}>
                  <Checkbox
                    className={s.inscriptionToggle}
                    label={<span className={s.label}>{t('product.addInscription')}</span>}
                    checked={withMessage}
                    onChange={(event) => setWithMessage(event.target.checked)}
                  />
                  {withMessage && (
                    <div className={s.inscriptionFields}>
                      <TextField
                        label={t('product.inscriptionText')}
                        placeholder={t('product.inscriptionPlaceholder')}
                        value={message}
                        onChange={(event) => setMessage(event.target.value)}
                        error={errors.message}
                        autoFocus={!editLine}
                      />
                      <ColorOptions
                        name="messageColor"
                        legend={t('product.inscriptionColor')}
                        options={config.messageColor}
                        value={chosenMessageColor}
                        onChange={setMessageColorId}
                      />
                    </div>
                  )}
                </div>
              )}
            </section>
          </>
        )}

        {orderable && (
          <section className={s.section} aria-labelledby="order-details">
            <h2 id="order-details" className={s.sectionTitle}>
              {t('product.orderDetails')}
            </h2>

            {needsPickup && (
              <PickupFields
                value={pickup}
                onChange={(value) => {
                  setPickupInput(value)
                  setErrors((e) => ({ ...e, date: undefined, time: undefined }))
                }}
                errors={errors}
              />
            )}

            {isCake && (
              <fieldset className={s.certificate}>
                <legend className={s.label}>{t('product.certificate')}</legend>
                <div className={s.radios}>
                  <Radio
                    name="certificate"
                    label={t('common.yes')}
                    checked={certificate}
                    onChange={() => setCertificate(true)}
                  />
                  <Radio
                    name="certificate"
                    label={t('common.no')}
                    checked={!certificate}
                    onChange={() => setCertificate(false)}
                  />
                </div>
              </fieldset>
            )}

            <TextArea
              label={t('product.orderComment')}
              placeholder={t('product.commentPlaceholder')}
              value={comment}
              onChange={(event) => setComment(event.target.value)}
            />
          </section>
        )}

        <Button type="submit" size="l" fullWidth disabled={!orderable || price === null}>
          {editLine
            ? t('product.saveChanges')
            : price !== null
              ? t('common.addToCartFor', { price: l.price(price) })
              : t('common.addToCart')}
        </Button>
      </form>

      <SizeGuideModal open={sizeGuideOpen} onClose={() => setSizeGuideOpen(false)} sizes={sizes} />
      <AddedToCartModal item={added} onClose={() => setAdded(null)} />

      <Modal
        open={conflict?.kind === 'date'}
        onClose={() => setConflict(null)}
        title={t('pickup.otherDateTitle')}
      >
        {conflict?.kind === 'date' && (
          <>
            <p className={s.modalText}>{t('pickup.otherDateText', { date: l.date(conflict.date) })}</p>
            <ModalActions>
              <ButtonLink variant="secondary" to={localize('/cart')}>
                {t('common.goToCart')}
              </ButtonLink>
              <Button onClick={() => setConflict(null)}>{t('sizeGuide.ok')}</Button>
            </ModalActions>
          </>
        )}
      </Modal>

      <Modal open={conflict?.kind === 'time'} onClose={() => setConflict(null)} title={t('pickup.timeConflictTitle')}>
        {conflict?.kind === 'time' && (
          <>
            <p className={s.modalText}>
              {t('pickup.timeConflictText', { date: l.date(conflict.date), time: l.pickupTime(conflict.cartTime) })}
            </p>
            <ModalActions>
              <Button variant="secondary" onClick={() => keepTime(conflict.cartTime)}>
                {l.pickupTime(conflict.cartTime)}
              </Button>
              <Button onClick={() => keepTime(conflict.newTime)}>{l.pickupTime(conflict.newTime)}</Button>
            </ModalActions>
          </>
        )}
      </Modal>
    </>
  )
}
