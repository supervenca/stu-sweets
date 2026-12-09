import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/Button/Button'
import Modal, { ModalActions } from '@/components/Modal/Modal'
import PickupFields, { type PickupErrors } from '@/components/PickupFields/PickupFields'
import { useAvailablePickupDays } from '@/queries/pickup.queries'
import type { CartPickup } from '@/stores/cart.store'
import s from './CheckoutPage.module.scss'

type Props = {
  open: boolean
  value: Partial<CartPickup>
  onSave: (value: CartPickup) => void
  onClose: () => void
}


export default function EditPickupModal({ open, value, onSave, onClose }: Props) {
  const { t } = useTranslation()
  return (
    <Modal open={open} onClose={onClose} title={t('cart.pickup')} overflowVisible>
      {/* fresh draft every time the modal opens */}
      {open && <EditPickupForm value={value} onSave={onSave} onClose={onClose} />}
    </Modal>
  )
}

function EditPickupForm({ value, onSave, onClose }: Omit<Props, 'open'>) {
  const { t } = useTranslation()
  const calendar = useAvailablePickupDays()
  const [draft, setDraft] = useState(value)
  const [errors, setErrors] = useState<PickupErrors>({})

  function save() {
    const next: PickupErrors = {}
    if (!draft.date) next.date = t('pickup.dateRequired')
    else if (calendar.days && !calendar.days.has(draft.date)) next.date = t('pickup.dateUnavailable')
    if (!draft.time) next.time = t('pickup.timeRequired')
    setErrors(next)
    if (Object.keys(next).length === 0) onSave({ date: draft.date!, time: draft.time! })
  }

  return (
    <>
      <p className={s.modalText}>{t('checkout.editPickupText')}</p>
      <PickupFields
        layout="column"
        value={draft}
        onChange={(next) => {
          setDraft(next)
          setErrors({})
        }}
        errors={errors}
      />
      <p className={s.address}>{t('contacts.pickupAddress')}</p>
      <ModalActions>
        <Button variant="secondary" onClick={onClose}>
          {t('common.cancel')}
        </Button>
        <Button onClick={save}>{t('checkout.save')}</Button>
      </ModalActions>
    </>
  )
}
