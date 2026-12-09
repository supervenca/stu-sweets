import type { Ref } from 'react'
import { useTranslation } from 'react-i18next'
import CalendarIcon from '@/assets/icons/calendar.svg?react'
import { useLocalized } from '@/i18n/useLocalized'
import s from './PickupDetails.module.scss'

type Props = {
  /** "YYYY-MM-DD" */
  date?: string | null
  /** "14:00-15:00" */
  time?: string | null
  /** Shows «Изменить дату и время» (checkout); none on the order confirmation */
  onChange?: () => void
  changeRef?: Ref<HTMLButtonElement>
  /** Red text under the address: date missing / no longer available */
  error?: string
  className?: string
}

export default function PickupDetails({ date, time, onChange, changeRef, error, className }: Props) {
  const { t } = useTranslation()
  const l = useLocalized()
  const errorId = 'pickup-details-error'

  return (
    <div className={className ? `${s.box} ${className}` : s.box} data-invalid={error ? '' : undefined}>
      <p className={s.title}>
        <CalendarIcon className={s.icon} aria-hidden />
        {date && time
          ? t('checkout.pickupSummary', { date: l.date(date), time: l.pickupTime(time) })
          : t('checkout.pickupNotSelected')}
      </p>
      <p className={s.address}>{t('contacts.pickupAddress')}</p>
      {error && (
        <p className={s.error} id={errorId}>
          {error}
        </p>
      )}
      {onChange && (
        <button
          ref={changeRef}
          type="button"
          className={s.change}
          onClick={onChange}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
        >
          {t('checkout.changeDateTime')}
        </button>
      )}
    </div>
  )
}
