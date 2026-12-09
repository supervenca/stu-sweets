import type { ReactNode } from 'react'
import InfoCircleIcon from '@/assets/icons/info-circle.svg?react'
import s from './Notice.module.scss'

type Props = {
  children: ReactNode
  /** status — polite announcement (default); alert — announced right away (a blocking problem) */
  role?: 'status' | 'alert'
  className?: string
}

export default function Notice({ children, role = 'status', className }: Props) {
  return (
    <div className={className ? `${s.notice} ${className}` : s.notice} role={role}>
      <InfoCircleIcon className={s.icon} aria-hidden />
      <div className={s.text}>{children}</div>
    </div>
  )
}
