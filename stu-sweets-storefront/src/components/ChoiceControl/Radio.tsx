import type { InputHTMLAttributes, ReactNode, Ref } from 'react'
import s from './ChoiceControl.module.scss'

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> & {
  label: ReactNode
  ref?: Ref<HTMLInputElement>
}

// UI Kit → Choice Control, Type=Radio (+ Radio / Indicator).
// Group several with the same `name` (e.g. "Сертификат: Да / Нет").
export default function Radio({ label, className, ref, ...inputProps }: Props) {
  return (
    <label className={className ? `${s.choice} ${className}` : s.choice}>
      <input ref={ref} type="radio" className={s.input} {...inputProps} />
      <span className={`${s.indicator} ${s.circle}`} aria-hidden>
        <span className={s.dot} />
      </span>
      <span className={s.label}>{label}</span>
    </label>
  )
}
