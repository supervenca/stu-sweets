import type { ReactNode, Ref, TextareaHTMLAttributes } from 'react'
import FormField from '@/components/FormField/FormField'
import { useFieldIds } from '@/components/FormField/useFieldIds'
import s from './TextArea.module.scss'

type Props = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label: ReactNode
  hint?: ReactNode
  error?: ReactNode
  ref?: Ref<HTMLTextAreaElement>
}

// UI Kit → Form Field, Type=Textarea (box 112px high, text from the top).
export default function TextArea({ label, hint, error, required, disabled, id, className, ref, ...textareaProps }: Props) {
  const ids = useFieldIds(id)

  return (
    <FormField {...ids} label={label} hint={hint} required={required} error={error} className={className}>
      <div className={s.box} data-invalid={error ? '' : undefined} data-disabled={disabled ? '' : undefined}>
        <textarea
          ref={ref}
          id={ids.controlId}
          className={s.textarea}
          required={required}
          disabled={disabled}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? ids.errorId : undefined}
          {...textareaProps}
        />
      </div>
    </FormField>
  )
}
