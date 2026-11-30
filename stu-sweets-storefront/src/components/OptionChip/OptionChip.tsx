import type { InputHTMLAttributes, ReactNode, Ref } from 'react'
import s from './OptionChip.module.scss'

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> & {
  label: ReactNode
  ref?: Ref<HTMLInputElement>
}

// UI Kit → Choice Control, Type=Option chip: a card-like single choice
// (product page: size XS…XL, filling). Under the hood it is a radio —
// give all chips of one group the same `name` and wrap them in
// <fieldset><legend>…</legend></fieldset> or role="radiogroup".
export default function OptionChip({ label, className, ref, ...inputProps }: Props) {
  return (
    <label className={className ? `${s.chip} ${className}` : s.chip}>
      <input ref={ref} type="radio" className={s.input} {...inputProps} />
      <span className={s.label}>{label}</span>
    </label>
  )
}
