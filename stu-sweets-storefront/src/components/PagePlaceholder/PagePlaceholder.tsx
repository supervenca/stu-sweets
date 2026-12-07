import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import Container from '@/components/Container/Container'
import s from './PagePlaceholder.module.scss'

type Props = {
  title: string
  children?: ReactNode
}

// TEMPORARY: stand-in body for pages whose design isn't implemented yet.
export default function PagePlaceholder({ title, children }: Props) {
  const { t } = useTranslation()

  return (
    <Container as="section" className={s.page}>
      <h1 className={s.title}>{title}</h1>
      <p className={s.note}>{children ?? t('common.underConstruction')}</p>
    </Container>
  )
}
