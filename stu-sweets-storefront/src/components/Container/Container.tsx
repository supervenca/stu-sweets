import type { ElementType, ReactNode } from 'react'
import s from './Container.module.scss'

type Props = {
  /** HTML tag, default <div> */
  as?: ElementType
  className?: string
  children: ReactNode
}

// Page content column: 1240px wide on desktop (the "Main" block on every
// Figma screen), with 16px side gutters on narrower screens.
export default function Container({ as: Tag = 'div', className, children }: Props) {
  return <Tag className={className ? `${s.container} ${className}` : s.container}>{children}</Tag>
}
