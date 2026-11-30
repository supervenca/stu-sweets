import type { ReactNode } from 'react'
import s from './FormField.module.scss'

export type FieldIds = {
  /** id for the control — the <label> points to it */
  controlId: string
  /** id of the error text — goes into the control's aria-describedby */
  errorId: string
}

type Props = FieldIds & {
  label: ReactNode
  /** Adds " *" after the label (checkout: Имя *, Телефон *, Email *) */
  required?: boolean
  /** Muted suffix after the label, e.g. "необязательно" → "Комментарий · необязательно" */
  hint?: ReactNode
  /** Error text under the control. Its presence = Error state. */
  error?: ReactNode
  /** Use when the control is not a native input (custom Select button). */
  labelAs?: 'label' | 'span'
  labelId?: string
  className?: string
  children: ReactNode
}

// UI Kit → Form Field: Label (UI/Label) → 12px → Control → 12px → Helper (error).
// The control itself is rendered by TextField / TextArea / Select.
export default function FormField({
  controlId,
  errorId,
  label,
  required,
  hint,
  error,
  labelAs = 'label',
  labelId,
  className,
  children,
}: Props) {
  const LabelTag = labelAs
  return (
    <div className={className ? `${s.field} ${className}` : s.field}>
      <LabelTag className={s.label} id={labelId} {...(labelAs === 'label' ? { htmlFor: controlId } : {})}>
        {label}
        {required && <span aria-hidden> *</span>}
        {hint && <span className={s.hint}> · {hint}</span>}
      </LabelTag>
      {children}
      {error && (
        <p className={s.error} id={errorId}>
          {error}
        </p>
      )}
    </div>
  )
}
