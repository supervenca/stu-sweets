import { useTranslation } from 'react-i18next'
import MinusIcon from '@/assets/icons/minus.svg?react'
import PlusIcon from '@/assets/icons/plus.svg?react'
import { Button } from '@/components/Button/Button'
import s from './QuantityStepper.module.scss'

type Props = {
  value: number
  onChange: (value: number) => void
  min?: number
  max?: number
  disabled?: boolean
  /** What is being counted, for screen readers, e.g. the product name */
  itemLabel?: string
}

// UI Kit → Quantity Stepper: [−] 1 [+], whole items only.
// Minimum (default 1): "−" is disabled. Removing an item is a separate button.
export default function QuantityStepper({ value, onChange, min = 1, max, disabled = false, itemLabel }: Props) {
  const { t } = useTranslation()
  const canDecrease = !disabled && value > min
  const canIncrease = !disabled && (max === undefined || value < max)

  return (
    <div className={s.stepper} role="group" aria-label={itemLabel ? `${t('common.quantity')}: ${itemLabel}` : t('common.quantity')}>
      <Button
        variant="secondary"
        icon={<MinusIcon />}
        aria-label={t('common.decreaseQuantity')}
        disabled={!canDecrease}
        onClick={() => onChange(value - 1)}
      />
      <output className={s.value} aria-live="polite">
        {value}
      </output>
      <Button
        variant="secondary"
        icon={<PlusIcon />}
        aria-label={t('common.increaseQuantity')}
        disabled={!canIncrease}
        onClick={() => onChange(value + 1)}
      />
    </div>
  )
}
