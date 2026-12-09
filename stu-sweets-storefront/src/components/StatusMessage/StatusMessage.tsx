import type { ReactNode } from 'react'
import CheckCircleIcon from '@/assets/icons/check-circle.svg?react'
import WarningCircleIcon from '@/assets/icons/warning-circle.svg?react'
import s from './StatusMessage.module.scss'

type Props = {
  type: 'success' | 'error'
  title: ReactNode
  children?: ReactNode
}

export default function StatusMessage({ type, title, children }: Props) {
  const Icon = type === 'success' ? CheckCircleIcon : WarningCircleIcon
  return (
    <div className={`${s.status} ${s[type]}`}>
      <Icon className={s.icon} aria-hidden />
      <h1 className={s.title}>{title}</h1>
      {children}
    </div>
  )
}
