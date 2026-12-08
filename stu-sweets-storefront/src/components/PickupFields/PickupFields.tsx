import { useTranslation } from 'react-i18next'
import ClockIcon from '@/assets/icons/clock.svg?react'
import DatePicker from '@/components/DatePicker/DatePicker'
import Select from '@/components/Select/Select'
import { useLocalized } from '@/i18n/useLocalized'
import { useAvailablePickupDays, usePickupTimes } from '@/queries/pickup.queries'
import type { CartPickup } from '@/stores/cart.store'
import s from './PickupFields.module.scss'

export type PickupErrors = { date?: string; time?: string }

type Props = {
  value: Partial<CartPickup>
  onChange: (value: Partial<CartPickup>) => void
  errors?: PickupErrors
  /** row — side by side (product page, cart); column — one under another (modal) */
  layout?: 'row' | 'column'
  className?: string
}

// Pickup date + time («Дата» / «Время»): product page, cart, checkout.
// Only days with `isAvailable` from the pickup calendar can be chosen;
// a saved day that is no longer available (filled up, closed) shows an error.
export default function PickupFields({ value, onChange, errors = {}, layout = 'row', className }: Props) {
  const { t } = useTranslation()
  const l = useLocalized()
  const calendar = useAvailablePickupDays()
  const times = usePickupTimes()

  const dateGone = Boolean(value.date && calendar.days && !calendar.days.has(value.date))
  const dateError = errors.date ?? (dateGone ? t('pickup.dateUnavailable') : undefined)

  return (
    <div className={[layout === 'row' ? s.row : s.column, className].filter(Boolean).join(' ')}>
      <DatePicker
        label={t('product.date')}
        value={value.date ?? null}
        onChange={(date) => onChange({ ...value, date })}
        availableDays={calendar.days ?? new Set()}
        maxDay={calendar.maxDay}
        placeholder={calendar.isPending ? '…' : t('product.selectDate')}
        disabled={calendar.isPending || calendar.isError}
        error={calendar.isError ? t('common.loadError') : dateError}
      />
      <Select
        label={t('product.time')}
        value={value.time ?? null}
        onChange={(time) => onChange({ ...value, time })}
        options={(times.data ?? []).map((time) => ({ value: time, label: l.pickupTime(time) }))}
        placeholder={t('product.selectTime')}
        panelTitle={t('pickup.availableTimes')}
        leadingIcon={<ClockIcon />}
        disabled={times.isPending || times.isError}
        error={errors.time}
      />
    </div>
  )
}
