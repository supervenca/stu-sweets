import type { InputHTMLAttributes, ReactNode, Ref } from 'react'
import CheckIcon from '@/assets/icons/check.svg?react'
import s from './ChoiceControl.module.scss'

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> & {
  label: ReactNode
  ref?: Ref<HTMLInputElement>
}

export default function Checkbox({ label, className, ref, ...inputProps }: Props) {
  return (
    <label className={className ? `${s.choice} ${className}` : s.choice}>
      <input ref={ref} type="checkbox" className={s.input} {...inputProps} />
      <span className={`${s.indicator} ${s.box}`} aria-hidden>
        <CheckIcon className={s.check} />
      </span>
      <span className={s.label}>{label}</span>
    </label>
  )
}
