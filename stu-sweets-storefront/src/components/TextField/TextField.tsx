import type { InputHTMLAttributes, ReactNode, Ref } from 'react'
import FormField from '@/components/FormField/FormField'
import { useFieldIds } from '@/components/FormField/useFieldIds'
import s from './TextField.module.scss'

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> & {
  label: ReactNode
  hint?: ReactNode
  error?: ReactNode
  /** Icon at the start of the box (24px), e.g. calendar */
  leadingIcon?: ReactNode
  ref?: Ref<HTMLInputElement>
}

// UI Kit → Form Field, Type=Text. States: Default / Focus / Error / Disabled / Filled.
// Works with react-hook-form's register(): ref + name + onChange + onBlur pass through.
export default function TextField({ label, hint, error, leadingIcon, required, disabled, id, className, ref, ...inputProps }: Props) {
  const ids = useFieldIds(id)

  return (
    <FormField {...ids} label={label} hint={hint} required={required} error={error} className={className}>
      <div className={s.box} data-invalid={error ? '' : undefined} data-disabled={disabled ? '' : undefined}>
        {leadingIcon && <span className={s.leadingIcon} aria-hidden>{leadingIcon}</span>}
        <input
          ref={ref}
          id={ids.controlId}
          className={s.input}
          required={required}
          disabled={disabled}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? ids.errorId : undefined}
          {...inputProps}
        />
      </div>
    </FormField>
  )
}
